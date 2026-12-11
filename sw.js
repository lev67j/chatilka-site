self.addEventListener("push", (event) =>
  event.waitUntil(
    self.registration.showNotification("Чатилка", {
      body: "Новое уведомление",
      icon: "/icon192.png",
      tag: "chatilka",
    }),
  ),
);
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const url = new URL("/#chat", self.location.origin).href;
      for (const tab of await clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      })) {
        if (new URL(tab.url).origin === self.location.origin) {
          await tab.navigate(url);
          return tab.focus();
        }
      }
      return clients.openWindow(url);
    })(),
  );
});
