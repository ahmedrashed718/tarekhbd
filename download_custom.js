import fs from 'fs';
import https from 'https';
import { URL } from 'url';

const images = [
  { url: 'https://images.pexels.com/photos/18175449/pexels-photo-18175449.jpeg?auto=compress&cs=tinysrgb&w=800', name: 'romance1.jpeg' },
  { url: 'https://images.pexels.com/photos/1759823/pexels-photo-1759823.jpeg?auto=compress&cs=tinysrgb&w=800', name: 'birthday.jpeg' },
  { url: 'https://images.pexels.com/photos/23384637/pexels-photo-23384637.jpeg?auto=compress&cs=tinysrgb&w=800', name: 'romance2.jpeg' },
  { url: 'https://images.pexels.com/photos/29614401/pexels-photo-29614401.jpeg?auto=compress&cs=tinysrgb&w=800', name: 'romance3.jpeg' }
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    };
    
    https.get(options, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 307 || res.statusCode === 308) {
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to get '${url}' (${res.statusCode})`));
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
      file.on('error', (err) => {
        fs.unlink(dest, () => reject(err));
      });
    }).on('error', reject);
  });
}

Promise.all(images.map(img => downloadFile(img.url, `assets/photos/${img.name}`)))
  .then(() => console.log('All downloads completed successfully!'))
  .catch(err => console.error('Error downloading:', err));
