import { Photo } from '../types';

type FlickrPhoto = {
  id: string;
  title: string;
  url_s?: string;
};

type FlickrResponse = {
  photos: {
    photo: FlickrPhoto[];
  };
  stat: string;
};

const API_URL =
  'https://api.flickr.com/services/rest/?method=flickr.photos.getRecent&per_page=20&page=1&api_key=6f102c62f41998d151e5a1b48713cf13&format=json&nojsoncallback=1&extras=url_s';

export async function fetchRecentPhotos(): Promise<Photo[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Flickr responded with ${response.status}`);
  }

  const data = (await response.json()) as FlickrResponse;

  if (data.stat !== 'ok') {
    throw new Error('Unexpected Flickr API response');
  }

  return data.photos.photo
    .filter(item => Boolean(item.url_s))
    .map(item => ({
      id: item.id,
      title: item.title || 'Untitled',
      url: item.url_s as string,
    }));
}



