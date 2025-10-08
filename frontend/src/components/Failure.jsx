export default function Failure() {
  return (
    <div className="flex flex-col justify-center items-center h-screen bg-red-700 text-white">
      <h1 className="text-4xl font-bold mb-4">❌ Payment Failed</h1>
      <p>Please try again later.</p>
    </div>
  );
}
