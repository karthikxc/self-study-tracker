import { useEffect } from "react";

export default function Notifications({ streak }) {
  useEffect(() => {
    if (Notification.permission !== "granted") {
      Notification.requestPermission();
    }

    if (streak === 0 && Notification.permission === "granted") {
      new Notification("⏰ Study today. Don't break your streak!");
    }
  }, [streak]);

  return null;
}
