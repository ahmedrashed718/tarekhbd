import fs from 'fs';
import https from 'https';

const images = [
  { url: 'https://images.pexels.com/photos/1024248/pexels-photo-1024248.jpeg?auto=compress&cs=tinysrgb&w=800', name: 'romance1.jpeg' },
  { url: 'https://images.pexels.com/photos/2055225/pexels-photo-2055225.jpeg?auto=compress&cs=tinysrgb&w=800', name: 'romance2.jpeg' },
  { url: 'https://images.pexels.com/photos/1767434/pexels-photo-1767434.jpeg?auto=compress&cs=tinysrgb&w=800', name: 'birthday.jpeg' },
  { url: 'https://images.pexels.com/photos/1381679/pexels-photo-1381679.jpeg?auto=compress&cs=tinysrgb&w=800', name: 'romance3.jpeg' }
];

images.forEach(img => {
  https.get(img.url, (res) => {
    if (res.statusCode === 301 || res.statusCode === 302) {
      https.get(res.headers.location, (redirectRes) => {
        const file = fs.createWriteStream(`assets/photos/${img.name}`);
        redirectRes.pipe(file);
      });
    } else {
      const file = fs.createWriteStream(`assets/photos/${img.name}`);
      res.pipe(file);
    }
  }).on('error', (err) => console.error(err));
});
