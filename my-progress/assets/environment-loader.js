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
  const script = document.createElement('script');
  script.src = useTest ? 'assets/app.test.js' : 'assets/app.js';
  script.defer = true;
  document.body.append(script);
})();
