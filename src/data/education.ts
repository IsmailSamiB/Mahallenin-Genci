export interface OptionCategory {
  category: string;
  items: string[];
}

export const UNIVERSITY_CATEGORIES: OptionCategory[] = [
  {
    category: "İstanbul Devlet",
    items: [
      "Boğaziçi Üniversitesi",
      "İstanbul Teknik Üniversitesi",
      "İstanbul Üniversitesi",
      "İstanbul Üni.-Cerrahpaşa",
      "Marmara Üniversitesi",
      "Yıldız Teknik Üniversitesi",
      "Galatasaray Üniversitesi",
      "Mimar Sinan Güzel Sanatlar Üni.",
      "İstanbul Medeniyet Üniversitesi",
      "Sağlık Bilimleri Üniversitesi",
      "Türk-Alman Üniversitesi",
    ],
  },
  {
    category: "İstanbul Vakıf",
    items: [
      "Koç Üniversitesi",
      "Sabancı Üniversitesi",
      "Bahçeşehir Üniversitesi",
      "İstanbul Bilgi Üniversitesi",
      "Özyeğin Üniversitesi",
      "Yeditepe Üniversitesi",
      "Kadir Has Üniversitesi",
      "Acıbadem Üniversitesi",
      "MEF Üniversitesi",
      "İstanbul Medipol Üniversitesi",
      "İstanbul Kültür Üniversitesi",
      "Işık Üniversitesi",
    ],
  },
  {
    category: "Açıköğretim ve Diğer",
    items: [
      "Anadolu Üniversitesi (AÖF)",
      "İstanbul Üniversitesi (AUZEF)",
      "Atatürk Üniversitesi (ATA-AÖF)",
      "Ankara Üniversitesi",
      "Orta Doğu Teknik Üniversitesi",
      "Ege Üniversitesi",
    ],
  },
];

export const DEPARTMENT_CATEGORIES: OptionCategory[] = [
  {
    category: "Mühendislik ve Teknoloji",
    items: [
      "Bilgisayar Mühendisliği",
      "Yazılım Mühendisliği",
      "Elektrik-Elektronik Müh.",
      "Endüstri Mühendisliği",
      "Makine Mühendisliği",
      "İnşaat Mühendisliği",
      "Yapay Zeka ve Veri Bilimi",
    ],
  },
  {
    category: "İktisadi ve İdari Bilimler",
    items: [
      "İşletme",
      "İktisat",
      "Siyaset Bilimi ve Uluslararası İlişkiler",
      "Maliye",
      "Yönetim Bilişim Sistemleri",
    ],
  },
  {
    category: "Sağlık Bilimleri",
    items: [
      "Tıp",
      "Diş Hekimliği",
      "Eczacılık",
      "Hemşirelik",
      "Fizyoterapi ve Rehabilitasyon",
      "Beslenme ve Diyetetik",
    ],
  },
  {
    category: "İnsan ve Toplum Bilimleri",
    items: [
      "Psikoloji",
      "Hukuk",
      "Sosyoloji",
      "Türk Dili ve Edebiyatı",
      "Tarih",
      "İngilizce Mütercim Tercümanlık",
    ],
  },
  {
    category: "Eğitim, İletişim ve Tasarım",
    items: [
      "Sınıf Öğretmenliği",
      "Rehberlik ve Psikolojik Danışmanlık",
      "İletişim ve Medya",
      "Mimarlık",
      "İç Mimarlık",
      "Grafik Tasarım",
    ],
  },
];

export const GRADE_CATEGORIES: OptionCategory[] = [
  {
    category: "Lisans / Ön Lisans",
    items: ["Hazırlık", "1. sınıf", "2. sınıf", "3. sınıf", "4. sınıf", "5. sınıf", "6. sınıf"],
  },
  {
    category: "Lisansüstü ve Diğer",
    items: ["Yüksek Lisans", "Doktora", "Yeni Mezun"],
  },
];

const SHORT_UNI: Record<string, string> = {
  "Marmara Üni.": "Marmara Üniversitesi",
  "Boğaziçi Üni.": "Boğaziçi Üniversitesi",
  "YTÜ": "Yıldız Teknik Üniversitesi",
  "İTÜ": "İstanbul Teknik Üniversitesi",
  "İÜ": "İstanbul Üniversitesi",
};

const SHORT_DEPT: Record<string, string> = {
  "Bilgisayar Müh.": "Bilgisayar Mühendisliği",
  "Elektrik-Elektronik Müh.": "Elektrik-Elektronik Müh.",
};

/** "Marmara Üni. · İşletme 3. sınıf" veya "Üniversite · Bölüm · Sınıf" metnini 3 parçaya ayırır */
export function parseEducation(raw: string): { university: string; department: string; grade: string } {
  const parts = raw
    .split("·")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 3) {
    return {
      university: SHORT_UNI[parts[0]] ?? parts[0],
      department: SHORT_DEPT[parts[1]] ?? parts[1],
      grade: parts[2],
    };
  }
  if (parts.length === 2) {
    const uni = SHORT_UNI[parts[0]] ?? parts[0];
    const m = parts[1].match(/^(.*?)\s+(\d+\.\s*sınıf|Hazırlık|Yüksek Lisans|Doktora|Yeni Mezun)$/i);
    if (m) {
      const dept = m[1].trim();
      return { university: uni, department: SHORT_DEPT[dept] ?? dept, grade: m[2].trim() };
    }
    return { university: uni, department: SHORT_DEPT[parts[1]] ?? parts[1], grade: "" };
  }
  return { university: raw.trim(), department: "", grade: "" };
}

export function formatEducation(edu: { university: string; department: string; grade: string }): string {
  return [edu.university.trim(), edu.department.trim(), edu.grade.trim()].filter(Boolean).join(" · ");
}
