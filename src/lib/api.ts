/**
 * Axios HTTP Client Instance
 * --------------------------
 * বাংলা ব্যাখ্যা:
 * ক্লায়েন্ট সাইড থেকে সমস্ত ডেটা ফেচিং, টাস্ক তৈরি, আপডেট, ডিলিট এবং অথেনটিকেশন
 * রিকোয়েস্ট পাঠানোর জন্য এই Axios ক্লায়েন্টটি ব্যবহৃত হয়।
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// রেসপন্স ইন্টারসেপ্টর (ত্রুটি হ্যান্ডলিং)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const customMessage =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'নেটওয়ার্ক বা সার্ভারে সমস্যা দেখা দিয়েছে।';
    return Promise.reject(new Error(customMessage));
  }
);

export default api;
