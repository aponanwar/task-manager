/**
 * Dhaka Metro Rail (MRT Line-6) Stations
 * ---------------------------------------
 * বাংলা ব্যাখ্যা:
 * ঢাকা মেট্রোরেল (এমআরটি লাইন-৬) এর উত্তরা উত্তর থেকে কমলাপুর পর্যন্ত ১৭টি স্টেশনের তালিকা।
 * প্রতিটি স্টেশনের আইডি, ইংরেজি নাম এবং বাংলা নাম এতে সংরক্ষিত রয়েছে।
 */

export interface MetroStation {
  id: string;
  nameEn: string;
  nameBn: string;
}

export const DHAKA_METRO_STATIONS: MetroStation[] = [
  { id: 'uttara_north', nameEn: 'Uttara North', nameBn: 'উত্তরা উত্তর' },
  { id: 'uttara_center', nameEn: 'Uttara Center', nameBn: 'উত্তরা সেন্টার' },
  { id: 'uttara_south', nameEn: 'Uttara South', nameBn: 'উত্তরা দক্ষিণ' },
  { id: 'pallabi', nameEn: 'Pallabi', nameBn: 'পল্লবী' },
  { id: 'mirpur_11', nameEn: 'Mirpur 11', nameBn: 'মিরপুর ১১' },
  { id: 'mirpur_10', nameEn: 'Mirpur 10', nameBn: 'মিরপুর ১০' },
  { id: 'kazipara', nameEn: 'Kazipara', nameBn: 'কাজীপাড়া' },
  { id: 'shewrapara', nameEn: 'Shewrapara', nameBn: 'শেওড়াপাড়া' },
  { id: 'agargaon', nameEn: 'Agargaon', nameBn: 'আগারগাঁও' },
  { id: 'bijoy_sarani', nameEn: 'Bijoy Sarani', nameBn: 'বিজয় সরণি' },
  { id: 'farmgate', nameEn: 'Farmgate', nameBn: 'ফার্মগেট' },
  { id: 'karwan_bazar', nameEn: 'Karwan Bazar', nameBn: 'কারওয়ান বাজার' },
  { id: 'shahbagh', nameEn: 'Shahbagh', nameBn: 'শাহবাগ' },
  { id: 'dhaka_university', nameEn: 'Dhaka University', nameBn: 'ঢাকা বিশ্ববিদ্যালয়' },
  { id: 'bangladesh_secretariat', nameEn: 'Bangladesh Secretariat', nameBn: 'বাংলাদেশ সচিবালয়' },
  { id: 'motijheel', nameEn: 'Motijheel', nameBn: 'মতিঝিল' },
  { id: 'kamalapur', nameEn: 'Kamalapur', nameBn: 'কমলাপুর' },
];

export const VALID_STATION_NAMES = DHAKA_METRO_STATIONS.map((s) => s.nameEn);

/**
 * স্টেশনের স্থানীয় নাম রিটার্ন করার ফাংশন (ভাষা অনুযায়ী)
 */
export function getStationName(stationValue?: string | null, lang: 'en' | 'bn' = 'en'): string {
  if (!stationValue) return lang === 'bn' ? 'অনির্ধারিত স্টেশন' : 'Unspecified Station';
  
  const found = DHAKA_METRO_STATIONS.find(
    (s) =>
      s.nameEn.toLowerCase() === stationValue.toLowerCase() ||
      s.nameBn === stationValue ||
      s.id === stationValue.toLowerCase()
  );

  if (found) {
    return lang === 'bn' ? found.nameBn : found.nameEn;
  }

  return stationValue;
}
