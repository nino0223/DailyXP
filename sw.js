const CACHE_NAME = 'dailyxp-cache-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/index.tsx',
  '/types.ts',
  '/constants.ts',
  '/hooks/useTasks.ts',
  '/hooks/useUser.ts',
  '/components/Header.tsx',
  '/components/AddTaskModal.tsx',
  '/components/TaskItem.tsx',
  '/components/TaskList.tsx',
  '/App.tsx',
  '/components/Navigation.tsx',
  '/components/WelcomeScreen.tsx',
  '/components/ProfileBar.tsx',
  '/components/icons/AppIcon.tsx',
  '/components/icons/CheckIcon.tsx',
  '/components/icons/PlusIcon.tsx',
  '/components/icons/PencilIcon.tsx',
  '/components/icons/TrashIcon.tsx',
  '/components/icons/BellIcon.tsx',
  '/components/icons/RefreshIcon.tsx',
  '/components/icons/CalendarIcon.tsx',
  '/components/icons/SunIcon.tsx',
  '/components/icons/CalendarDaysIcon.tsx',
  '/components/icons/CalendarMonthIcon.tsx',
  '/components/icons/UserIcon.tsx',
  'https://cdn.tailwindcss.com',
  'https://aistudiocdn.com/react@^19.2.0',
  'https://aistudiocdn.com/react-dom@^19.2.0/',
  'https://aistudiocdn.com/react@^19.2.0/'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(URLS_TO_CACHE);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
