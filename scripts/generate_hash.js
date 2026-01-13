import bcrypt from 'bcryptjs';
import fs from 'fs';

const password = 'MerchantWealth2001@';
const salt = bcrypt.genSaltSync(10);
const hash = bcrypt.hashSync(password, salt);

fs.writeFileSync('hash.txt', hash);
console.log('Done');
