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

const RECENT_PHOTOS_URL =
  'https://api.flickr.com/services/rest/?method=flickr.photos.getRecent&per_page=20&api_key=6f102c62f41998d151e5a1b48713cf13&format=json&nojsoncallback=1&extras=url_s';

const SEARCH_PHOTOS_URL =
  'https://api.flickr.com/services/rest/?method=flickr.photos.search&api_key=6f102c62f41998d151e5a1b48713cf13&format=json&nojsoncallback=1&extras=url_s';

export async function fetchRecentPhotos(page = 1): Promise<Photo[]> {
  const response = await fetch(`${RECENT_PHOTOS_URL}&page=${page}`);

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
      height: 0, // Placeholder, API doesn't always return height
      width: 0,  // Placeholder
    }));
}

export async function searchPhotos(text: string, page = 1): Promise<Photo[]> {
  const query = encodeURIComponent(text);
  const response = await fetch(`${SEARCH_PHOTOS_URL}&text=${query}&page=${page}`);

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




