# Hospital website

Plain HTML, CSS and JavaScript. No build step. Upload the whole folder to any web host.
English pages are in this folder and Marathi pages are in `mr/`.

## Add your details

Open `config.js` in any text editor and replace everything in [square brackets]. Every page updates.
Dashed boxes on the site mark what is still missing.

- Hospital name, address, city, website address, Google Maps link
- Phone, WhatsApp number, email
- Emergency: `available` (true or false) and emergency number
- OPD hours for each day
- Each doctor: name, degrees, registration number, experience, languages, OPD timings, photo
- Insurance and schemes, payment methods, consultation fee, walk-in policy
- Privacy contact and policy date

The hospital name is also in the `<title>` line of each page, so that search engines see it.
If the name changes, change it there too.

## The moving parts

- `assets/scene.js` draws the body and eye made of light. It needs no library, pauses when off screen, and stays still for people who turn off motion on their device.
- `assets/street.svg` is the street in the "clear sight" comparison.
- The doctor pictures are drawings. Real photos replace them once you add the file name in `config.js`.

## Before launch

1. Both doctors read and correct the treatment and patient information pages, in both languages.
2. A fluent Marathi speaker checks the Marathi pages.
3. Remove any treatment the hospital does not offer, from the page and from its links on Home, Doctors and the body picture.
4. Set `medicalTextApproved: true` in `config.js` to remove the yellow "Draft medical text" strip.
5. Have the privacy policy checked against current Indian data protection rules.
6. Send yourself a test appointment from a phone.

## Changing text

Treatment and page text sits in the HTML files. Make each change in the English file and in the file of the same name in `mr/`.
The fonts in `assets/fonts` are free to use under the licences beside them.
