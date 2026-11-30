import type { FirebaseMessagingTypes } from "@react-native-firebase/messaging";
import { executeAction } from "@mendix/piw-utils-internal";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { NativeModules, Platform } from "react-native";
import { ActionValue, ValueStatus, Option } from "mendix";
import notifee, { EventType, Notification as LocalNotification } from "react-native-notify-kit";

import { ActionsType, NotificationsProps } from "../typings/NotificationsProps";

// re-declare the library's type because: 1) it doesn't match library version 2) the definition file exports two symbols with same name.
interface ActionData {
    actionName?: string;
    guid?: string;
}

interface Notification {
    data: Option<ActionData>;
    title: Option<string>;
    body: Option<string>;
    subTitle: Option<string>;
}

type Messaging = typeof import("@react-native-firebase/messaging").default;

/**
 * Firebase is an optional dependency of this widget: it is not declared as a native dependency, so apps that only use
 * local notifications don't require Firebase configuration. It's available when another part of the app (e.g. the
 * "Get push notification token" action) depends on it. Only load it when its native modules are present.
 */
async function loadMessaging(): Promise<Messaging | undefined> {
    if (!NativeModules.RNFBAppModule || !NativeModules.RNFBMessagingModule) {
        return undefined;
    }
    try {
        const module = await import("@react-native-firebase/messaging");
        return module.default;
    } catch (error) {
        console.warn("Notifications: failed to load @react-native-firebase/messaging", error);
        return undefined;
    }
}

type EventKind = "receive" | "open";

// A notification can be received and later opened, so duplicates are tracked per event kind. Push messages that are
// also displayed through notify-kit carry the Firebase message id, so they are only handled once per kind.
function getDedupeKey(kind: EventKind, id: string | undefined): string | undefined {
    return id === undefined ? undefined : `${kind}:${id}`;
}

function getLocalNotificationId(notification: LocalNotification): string | undefined {
    const messageId = notification.data?.[Platform.OS === "ios" ? "gcm.message_id" : "google.message_id"];
    return typeof messageId === "string" ? messageId : notification.id;
}

export function Notifications(props: NotificationsProps<undefined>): null {
    const knownIds = useRef(new Set<string>());
    const initialLocalNotificationChecked = useRef(false);

    // Compute loadNotifications from props availability status
    const loadNotifications = useMemo(() => {
        const propsToCheck = [props.guid, props.title, props.subtitle, props.body, props.action];
        return propsToCheck.every(prop => !prop || prop.status === ValueStatus.Available);
    }, [props.guid, props.title, props.subtitle, props.body, props.action]);
    const handleNotification = useCallback(
        (
            notification: Notification,
            getHandler: (action: ActionsType) => Option<ActionValue>,
            dedupeKey: string | undefined
        ): void => {
            const body: string = notification.body ?? "";
            const title: string = notification.title ?? "";
            const subtitle: string = notification.subTitle ?? "";
            const actions = props.actions.filter(item => item.name === notification.data?.actionName);

            if (actions.length === 0) {
                return;
            }

            if (dedupeKey !== undefined) {
                if (knownIds.current.has(dedupeKey)) {
                    return;
                } else {
                    knownIds.current.add(dedupeKey);
                }
            }

            props.guid?.setValue(notification.data?.guid);
            props.title?.setValue(title);
            props.subtitle?.setValue(subtitle);
            props.body?.setValue(body);
            props.action?.setValue(actions.map(action => action.name).join(" "));

            actions.forEach(action => executeAction(getHandler(action)));
        },
        [props.actions, props.guid, props.title, props.subtitle, props.body, props.action]
    );

    const onLocalEvent = useCallback(
        (kind: EventKind, notification: LocalNotification | undefined): void => {
            if (notification === undefined || notification.data === undefined) {
                return;
            }
            handleNotification(
                {
                    data: notification.data,
                    title: notification.title,
                    body: notification.body,
                    subTitle: notification.subtitle
                },
                action => (kind === "receive" ? action.onReceive : action.onOpen),
                getDedupeKey(kind, getLocalNotificationId(notification))
            );
        },
        [handleNotification]
    );

    const remoteMessageHandlerHelpers = (
        notification: FirebaseMessagingTypes.Notification
    ): Pick<Notification, "title" | "subTitle" | "body"> => ({
        title: notification.title,
        body: notification.body,
        subTitle: notification.ios?.subtitle
    });

    const onReceive = useCallback(
        (message: FirebaseMessagingTypes.RemoteMessage): void => {
            const { messageId, notification, data } = message;
            if (notification) {
                handleNotification(
                    {
                        data,
                        ...remoteMessageHandlerHelpers(notification)
                    },
                    action => action.onReceive,
                    getDedupeKey("receive", messageId)
                );
            }
        },
        [handleNotification]
    );

    const onOpen = useCallback(
        (message: FirebaseMessagingTypes.RemoteMessage): void => {
            const { messageId, notification, data } = message;
            if (notification) {
                handleNotification(
                    {
                        data,
                        ...remoteMessageHandlerHelpers(notification)
                    },
                    action => action.onOpen,
                    getDedupeKey("open", messageId)
                );
            }
        },
        [handleNotification]
    );

    // Local notifications (react-native-notify-kit)
    useEffect(() => {
        // wait for all used DynamicValues are available before configuring, else handleNotification is invoked while
        // properties in scope are loading.
        if (!loadNotifications) {
            return;
        }

        // Handle a notification that opened the app from a killed state
        if (!initialLocalNotificationChecked.current) {
            initialLocalNotificationChecked.current = true;
            notifee.getInitialNotification().then(initialNotification => {
                if (initialNotification) {
                    onLocalEvent("open", initialNotification.notification);
                }
            });
        }

        // Handle notifications delivered or pressed while the app is in the foreground
        const unsubscribe = notifee.onForegroundEvent(({ type, detail }) => {
            if (type === EventType.DELIVERED) {
                onLocalEvent("receive", detail.notification);
            } else if (type === EventType.PRESS) {
                onLocalEvent("open", detail.notification);
            }
        });
        return unsubscribe;
    }, [loadNotifications, onLocalEvent]);

    // Remote (push) notifications, only when Firebase is available in the app
    useEffect(() => {
        if (!loadNotifications) {
            return;
        }

        let cancelled = false;
        let unsubscribers: Array<() => void> = [];

        loadMessaging().then(messaging => {
            if (cancelled || !messaging) {
                return;
            }

            if (!messaging().isDeviceRegisteredForRemoteMessages) {
                messaging().registerDeviceForRemoteMessages();
            }
            messaging()
                .getInitialNotification()
                .then((notificationOpen: FirebaseMessagingTypes.RemoteMessage | null) => {
                    if (notificationOpen && !cancelled) {
                        onOpen(notificationOpen);
                    }
                });
            unsubscribers = [
                messaging().onMessage(async (notification: FirebaseMessagingTypes.RemoteMessage) =>
                    onReceive(notification)
                ),
                messaging().onNotificationOpenedApp(async (notificationOpen: FirebaseMessagingTypes.RemoteMessage) =>
                    onOpen(notificationOpen)
                )
            ];
        });

        return () => {
            cancelled = true;
            unsubscribers.forEach(unsubscribe => unsubscribe());
        };
    }, [loadNotifications, onOpen, onReceive]);

    return null;
}
