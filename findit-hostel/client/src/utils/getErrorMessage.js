export default function getErrorMessage(err) {
  if (err && err.response && err.response.data && err.response.data.message) {
    return err.response.data.message;
  }
  if (err && err.message) {
    return err.message;
  }
  if (err && err.request) {
    return "Cannot reach the server. Is the backend running?";
  }
  return "Something went wrong. Please try again.";
}