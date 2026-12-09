export type DeliveryMode = 'home' | 'desk';

export interface Wilaya {
  code: string;
  nameFr: string;
  nameAr: string;
  fee: number;
  deskFee?: number;
}

/** Retourne le tarif de livraison estimé selon le mode Noest (Domicile ou Stop Desk). */
export function getWilayaDeliveryFee(wilaya: Wilaya, mode: DeliveryMode): number {
  if (mode === 'desk') {
    return wilaya.deskFee ?? Math.max(350, wilaya.fee - 200);
  }
  return wilaya.fee;
}

// Liste officielle des 58 wilayas d'Algérie avec tarifs de livraison estimatifs (DA)
export const WILAYAS_ALGERIE: Wilaya[] = [
  { code: '01', nameFr: 'Adrar', nameAr: 'أدرار', fee: 1100 },
  { code: '02', nameFr: 'Chlef', nameAr: 'الشلف', fee: 600 },
  { code: '03', nameFr: 'Laghouat', nameAr: 'الأغواط', fee: 850 },
  { code: '04', nameFr: 'Oum El Bouaghi', nameAr: 'أم البواقي', fee: 650 },
  { code: '05', nameFr: 'Batna', nameAr: 'باتنة', fee: 650 },
  { code: '06', nameFr: 'Béjaïa', nameAr: 'بجاية', fee: 600 },
  { code: '07', nameFr: 'Biskra', nameAr: 'بسكرة', fee: 800 },
  { code: '08', nameFr: 'Béchar', nameAr: 'بشار', fee: 1000 },
  { code: '09', nameFr: 'Blida', nameAr: 'البليدة', fee: 500 },
  { code: '10', nameFr: 'Bouira', nameAr: 'البويرة', fee: 600 },
  { code: '11', nameFr: 'Tamanrasset', nameAr: 'تمنراست', fee: 1200 },
  { code: '12', nameFr: 'Tébessa', nameAr: 'تبسة', fee: 700 },
  { code: '13', nameFr: 'Tlemcen', nameAr: 'تلمسان', fee: 650 },
  { code: '14', nameFr: 'Tiaret', nameAr: 'تيارت', fee: 700 },
  { code: '15', nameFr: 'Tizi Ouzou', nameAr: 'تيزي وزو', fee: 600 },
  { code: '16', nameFr: 'Alger', nameAr: 'الجزائر', fee: 500 },
  { code: '17', nameFr: 'Djelfa', nameAr: 'الجلفة', fee: 800 },
  { code: '18', nameFr: 'Jijel', nameAr: 'جيجل', fee: 650 },
  { code: '19', nameFr: 'Sétif', nameAr: 'سطيف', fee: 600 },
  { code: '20', nameFr: 'Saïda', nameAr: 'سعيدة', fee: 700 },
  { code: '21', nameFr: 'Skikda', nameAr: 'سكيكدة', fee: 650 },
  { code: '22', nameFr: 'Sidi Bel Abbès', nameAr: 'سيدي بلعباس', fee: 650 },
  { code: '23', nameFr: 'Annaba', nameAr: 'عنابة', fee: 600 },
  { code: '24', nameFr: 'Guelma', nameAr: 'قالمة', fee: 650 },
  { code: '25', nameFr: 'Constantine', nameAr: 'قسنطينة', fee: 600 },
  { code: '26', nameFr: 'Médéa', nameAr: 'المدية', fee: 600 },
  { code: '27', nameFr: 'Mostaganem', nameAr: 'مستغانم', fee: 650 },
  { code: '28', nameFr: "M'Sila", nameAr: 'المسيلة', fee: 700 },
  { code: '29', nameFr: 'Mascara', nameAr: 'معسكر', fee: 650 },
  { code: '30', nameFr: 'Ouargla', nameAr: 'ورقلة', fee: 950 },
  { code: '31', nameFr: 'Oran', nameAr: 'وهران', fee: 600 },
  { code: '32', nameFr: 'El Bayadh', nameAr: 'البيض', fee: 900 },
  { code: '33', nameFr: 'Illizi', nameAr: 'إليزي', fee: 1200 },
  { code: '34', nameFr: 'Bordj Bou Arréridj', nameAr: 'برج بوعريريج', fee: 650 },
  { code: '35', nameFr: 'Boumerdès', nameAr: 'بومرداس', fee: 500 },
  { code: '36', nameFr: 'El Tarf', nameAr: 'الطارف', fee: 650 },
  { code: '37', nameFr: 'Tindouf', nameAr: 'تندوف', fee: 1200 },
  { code: '38', nameFr: 'Tissemsilt', nameAr: 'تيسمسيلت', fee: 700 },
  { code: '39', nameFr: 'El Oued', nameAr: 'الوادي', fee: 900 },
  { code: '40', nameFr: 'Khenchela', nameAr: 'خنشلة', fee: 700 },
  { code: '41', nameFr: 'Souk Ahras', nameAr: 'سوق أهراس', fee: 700 },
  { code: '42', nameFr: 'Tipaza', nameAr: 'تيبازة', fee: 500 },
  { code: '43', nameFr: 'Mila', nameAr: 'ميلة', fee: 650 },
  { code: '44', nameFr: 'Aïn Defla', nameAr: 'عين الدفلى', fee: 600 },
  { code: '45', nameFr: 'Naâma', nameAr: 'النعامة', fee: 900 },
  { code: '46', nameFr: 'Aïn Témouchent', nameAr: 'عين تموشنت', fee: 650 },
  { code: '47', nameFr: 'Ghardaïa', nameAr: 'غرداية', fee: 900 },
  { code: '48', nameFr: 'Relizane', nameAr: 'غليزان', fee: 650 },
  { code: '49', nameFr: 'Timimoun', nameAr: 'تيميمون', fee: 1100 },
  { code: '50', nameFr: 'Bordj Badji Mokhtar', nameAr: 'برج باجي مختار', fee: 1200 },
  { code: '51', nameFr: 'Ouled Djellal', nameAr: 'أولاد جلال', fee: 850 },
  { code: '52', nameFr: 'Béni Abbès', nameAr: 'بني عباس', fee: 1050 },
  { code: '53', nameFr: 'In Salah', nameAr: 'عين صالح', fee: 1150 },
  { code: '54', nameFr: 'In Guezzam', nameAr: 'عين قزام', fee: 1200 },
  { code: '55', nameFr: 'Touggourt', nameAr: 'تقرت', fee: 900 },
  { code: '56', nameFr: 'Djanet', nameAr: 'جانت', fee: 1200 },
  { code: '57', nameFr: "El M'Ghair", nameAr: 'المغير', fee: 900 },
  { code: '58', nameFr: 'El Meniaa', nameAr: 'المنيعة', fee: 950 },
];
