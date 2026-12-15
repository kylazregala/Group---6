
type NotificationProps = {
  type: "success" | "error" | "info";
  message: string;
};

function Notification({ type, message }: NotificationProps) {
  if (!message) return null;

  return (
    <div
      className={`notification notification-${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      {message}
    </div>
  );
}

export default Notification;
