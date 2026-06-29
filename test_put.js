async function test() {
  const res = await fetch('http://127.0.0.1:3000/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      minOrder: 160,
      deliveryCharge: 60,
      freeDeliveryThreshold: 599,
      whatsappNumber: '1234567890'
    })
  });
  console.log('Status:', res.status);
  const text = await res.text();
  console.log('Body:', text);
}
test();
