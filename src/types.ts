export type Role = 
  | 'ম্যানেজার🤵‍♂️' 
  | 'ভোকালিস্ট🎤' 
  | 'কো ভেকালিস্ট🎵' 
  | 'মৃদঙ্গ বাদক🪘' 
  | 'ড্রামস বাদক🥁' 
  | 'বেইজ গিটারিস্ট🎸' 
  | 'কিবোর্ড🎹' 
  | 'বাঁশি🎷' 
  | 'লিড গিটারিস্ট🎸' 
  | 'উকুলেলে বাদক🪕';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  role: Role;
  blood_group: string;
  address: string;
  avatar_url?: string;
  created_at: string;
}

export interface Program {
  id: string;
  name: string;
  location: string;
  date: string;
  time: string;
  emergency_contact: string;
  status: 'upcoming' | 'finished' | 'canceled';
  created_at: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  created_at: string;
}

export interface PracticeSchedule {
  id: string;
  date: string;
  time: string;
  location: string;
}

export interface Payment {
  id: string;
  user_id: string;
  program_name: string;
  amount: number;
  date: string;
}

export interface SliderImage {
  id: string;
  url: string;
}
