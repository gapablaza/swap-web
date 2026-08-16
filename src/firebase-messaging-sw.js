importScripts('https://www.gstatic.com/firebasejs/9.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.10.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyDfqlRqkhyxTSAVmUZ1IAlwLuQ3-3eJKWg',
  authDomain: 'swap-dev.firebaseapp.com',
  databaseURL: 'https://swap-dev.firebaseio.com',
  projectId: 'swap-dev',
  storageBucket: 'swap-dev.appspot.com',
  messagingSenderId: '923093833451',
  appId: '1:923093833451:web:c92d3e58527e3e10e710ae',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log(
    '[firebase-messaging-sw.js] Received background message ',
    payload
  );
  // Customize notification here
  const notificationTitle = 'Nuevo mensaje';
  const notificationOptions = {
    body: 'Presiona para revisar en detalle',
    icon: '/assets/icons/icon-192x192.png',
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
  