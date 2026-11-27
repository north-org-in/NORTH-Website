/** Free stock photography, downloaded from the credited Unsplash photo pages. */
export const stockPhotos = {
  '/images/stock/patient-care.jpg': { photographer: 'National Cancer Institute', url: 'https://unsplash.com/photos/person-wearing-gold-wedding-band-BxXgTQEw1M4' },
  '/images/stock/microscope-research.jpg': { photographer: 'National Cancer Institute', url: 'https://unsplash.com/photos/man-looking-at-microscope-rHfsPolwIgk' },
  '/images/stock/laboratory-pipette.jpg': { photographer: 'CDC', url: 'https://unsplash.com/photos/person-using-pipette-in-laboratory-wDxFn_dBEC0' },
  '/images/stock/board-meeting.jpg': { photographer: 'Amari Shutters', url: 'https://unsplash.com/photos/diverse-group-of-people-in-a-business-meeting-I-YvZzFmxVk' },
} as const;

export function getPhotoCredit(src: string) {
  return stockPhotos[src as keyof typeof stockPhotos];
}
