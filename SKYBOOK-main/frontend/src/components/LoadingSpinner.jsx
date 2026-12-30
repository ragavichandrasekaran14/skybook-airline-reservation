export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="loader-box">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  );
}
