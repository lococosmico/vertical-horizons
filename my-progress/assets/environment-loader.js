(() => {
  const localTestHost = location.origin === 'http://localhost:8000';
  let useTest = false;

  if (localTestHost) {
    try {
      if (new URLSearchParams(location.search).get('vh-env') === 'test') {
        sessionStorage.setItem('vh-env', 'test');
      }
      useTest = sessionStorage.getItem('vh-env') === 'test';
    } catch {
      useTest = new URLSearchParams(location.search).get('vh-env') === 'test';
    }
  }

  const loadApp = () => {
    if (document.querySelector('script[data-vh-app-bundle]')) return;

    const script = document.createElement('script');
    script.dataset.vhAppBundle = 'true';
    script.src = useTest
      ? 'assets/app.test.js'
      : 'assets/app.js?v=20261221-unified-logbook-bridge-v1';
    script.defer = true;
    document.body.append(script);
  };

  const languageScript = document.createElement('script');
  languageScript.src = 'assets/i18n.js?v=20261221-unified-logbook-bridge-v1';
  languageScript.onload = loadApp;
  languageScript.onerror = loadApp;
  document.body.append(languageScript);
})();
