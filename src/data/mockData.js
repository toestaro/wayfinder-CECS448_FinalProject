// ALL fictional data lives here. Nothing is real, live or sent anywhere.

export const USER = { name: 'Ringo Starr', first: 'Ringo' };

export const FAVORITES = [
  { name: 'Home', icon: 'home', mins: 20 },
  { name: 'Work', icon: 'work', mins: 35 },
  { name: 'Cafe', icon: 'cafe', mins: 5 },
  { name: 'Gym', icon: 'gym', mins: 15 },
];
export const RECENTS = [{ name: 'Studio', icon: 'music', mins: 12 }];

// places the search box can find
export const PLACES = [
  ...FAVORITES, ...RECENTS,
  { name: 'City Library', icon: 'pin', mins: 9 },
  { name: 'Harbor Market', icon: 'pin', mins: 14 },
];

export const ACCOMMODATIONS = [
  { id: 'ramp', label: 'Wheelchair ramp deploys automatically', short: 'ramp' },
  { id: 'text', label: 'Text and vibration alerts (hard of hearing)', short: 'text alerts' },
  { id: 'voice', label: 'Spoken (text-to-speech) alerts', short: 'spoken alerts' },
  { id: 'time', label: 'Extra boarding time', short: 'extra boarding time' },
];
export const DEFAULT_PROFILE = ['ramp', 'text'];

// two routes per trip; times come from the chosen destination
export const routesFor = (mins) => [
  { id: 'r1', name: 'Line 12 Express', vehicle: 'Shuttle 204', desc: 'Blue shuttle · ramp on the right side',
    transfers: 0, pickup: 'Long and Winding Road stop, step-free', stepFree: true, mins },
  { id: 'r2', name: 'Line 7 + Line 3', vehicle: 'Shuttle 117', desc: 'Green shuttle · ramp on the right side',
    transfers: 1, pickup: 'Long and Winding Road stop, one step at the transfer', stepFree: false, mins: mins + 6 },
];

// the scripted route change (use case 2)
export const DISRUPTION = {
  what: 'Road closed on Abbey Road for construction.',
  detail: 'Adds about 6 minutes. Expected to last about 40 minutes.',
};
export const ALT_STOPS = [
  { id: 'a1', stop: 'Penny Lane Stop', walk: '2 min walk, step-free with curb ramps', access: 'Ramp accessible', delay: 6 },
  { id: 'a2', stop: 'Long and Winding Road North Stop', walk: '5 min walk, one gentle slope', access: 'Ramp accessible', delay: 9 },
];

export const ASSISTANT = {
  name: 'Yoko (remote assistant)',
  messages: [
    'I can see your location and the road closure. Finding an accessible option now.',
    'Go to Penny Lane Stop. 2 min walk, step-free with curb ramps. A shuttle will meet you there.',
  ],
};

export const PAYMENT = 'Card ending 4242';
export const HISTORY = [{ name: 'Studio', when: 'Nov 28' }, { name: 'Cafe', when: 'Nov 26' }];
