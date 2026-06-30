async function test() {
  const res = await fetch('http://localhost:3000/api/settings');
  console.log('Status:', res.status);
  console.log('Headers:', Object.fromEntries(res.headers));
  console.log('Body:', await res.text());
}
test();
