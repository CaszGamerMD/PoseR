// Shared pending queue settings for the 3D Pose Studio.
//
// Leave firebaseUrl empty to keep the queue on this device only (browser storage).
// To collect poses from all visitors and review them from any device, create a
// Firebase Realtime Database and paste its URL here, with no trailing slash:
//   window.POSE_DB_CONFIG = {firebaseUrl: 'https://your-project-default-rtdb.firebaseio.com'};
// Setup steps and database rules are in README.md. Do not put private keys here:
// this file is public and is served with the site.
window.POSE_DB_CONFIG = {
  firebaseUrl: ''
};
