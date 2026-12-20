(() => {
  const localTestHost = location.origin === 'http://localhost:8000';
  let useTest = false;
  if (localTestHost) {
    try {
      if (new URLSearchParams(location.search).get('vh-env') === 'test') sessionStorage.setItem('vh-env', 'test');
      useTest = sessionStorage.getItem('vh-env') === 'test';
    } catch {
      useTest = new URLSearchParams(location.search).get('vh-env') === 'test';
    }
  }
  const loadApp = () => {
    const script = document.createElement('script');
    script.src = useTest ? 'assets/app.test.js' : 'assets/app.js?v=20261216-coach-role-fix';
    script.defer = true;
    document.body.append(script);
  };
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = 'assets/i18n.css';
  document.head.append(style);
  const languageScript = document.createElement('script');
  languageScript.src = 'assets/i18n.js?v=20261217-language-audit';
  languageScript.onload = loadApp;
  languageScript.onerror = loadApp;
  document.body.append(languageScript);
})();
