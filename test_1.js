const myHeaders = new Headers();
myHeaders.append(
  'Authorization',
  'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6IkNoZXRhbiBNZW5hcmlhIiwiZW1haWwiOiJjbWVuYXJpYUBwcmVzY291dGVyLmNvbSIsImlkIjoiNWVhYjQ0NmItNzhhNy00M2M5LThjZjgtYjEzZjA4NzY4Yjk1Iiwic3ViIjoiNTJiNmUzM2YtNzk0Mi00YjFjLTgzYmUtYmQwNWY2NGI4ZmRkIiwiaWF0IjoxNzI3Njk3MzE5fQ.ww-wRAQlaIE7_V75lGD7u3wlg1mmKf5iEsZCBYLfMuc'
);

const raw = '';

const requestOptions = {
  method: 'POST',
  headers: myHeaders,
  body: raw,
  redirect: 'follow',
};

fetch(
  'https://auxee-ca-gateway-qa-wus.orangerock-849186b3.westus.azurecontainerapps.io/api/chat/ms-files?q=output',
  requestOptions
)
  .then((response) => response.text())
  .then((result) => console.log(result))
  .catch((error) => console.error(error));
