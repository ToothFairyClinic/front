/**
 * Рядок прайсу -> сторінка послуги. Та сама карта, що в GTM-скрипті цін (configs.json, toothfairy.clinic):
 * перевіряється "Заголовок розділу | назва рядка", перше збігання виграє. Правити разом із картою GTM.
 */
const RULES: [RegExp, string, string][] = [
  [/^(Дитяча стоматологія|Pediatric dentistry) \| (Встановлення (цирконієвої|металевої) коронки|(Zirconia|Stainless steel) crown)/i, "koronky-dlia-ditei", "dental-crowns-for-children"],
  [/^(Дитяча стоматологія|Pediatric dentistry) \| (Консультація анестезіолога|Anaesthetist|Лікування в умовах загального|Treatment under general)/i, "likuvannia-zubiv-pid-narkozom-u-ditei", "dental-treatment-under-anesthesia-for-children"],
  [/^(Дитяча стоматологія|Pediatric dentistry) \| (Лікування карієсу|Cavity)/i, "likuvannia-kariiesu-u-ditei", "caries-treatment-for-children"],
  [/^(Дитяча стоматологія|Pediatric dentistry) \| (Лікування пульпіту|Pulpitis)/i, "likuvannia-pulpitu-u-ditei", "pulpitis-treatment-for-children"],
  [/^(Дитяча стоматологія|Pediatric dentistry) \| (Видалення тимчасового|Baby tooth extraction)/i, "vydalennia-molochnoho-zuba", "baby-tooth-extraction"],
  [/^(Дитяча стоматологія|Pediatric dentistry) \| /i, "dytyacha-stomatologiya", "pediatric-dentistry"],
  [/\| (Ендодонт|Root canal)/i, "likuvannya-kanaliv", "root-canal-treatment"],
  [/\| (Лікування карієсу|Cavity treatment)/i, "likuvannia-kariiesu", "dental-caries-treatment"],
  [/\| (Професійна гігієна|Professional teeth cleaning|Чистка в змінному|Cleaning during)/i, "profesiina-hihiiena-zubiv", "professional-teeth-cleaning"],
  [/\| (Реставрація зубів|Tooth restoration)/i, "restavratsiia-zubiv", "dental-restoration"],
  [/(мудрості|wisdom)/i, "vydalennia-zuba-mudrosti", "wisdom-tooth-extraction"],
  [/\| (Видалення постійного|Permanent tooth extraction)/i, "vydalennia-zuba", "tooth-extraction"],
  [/^(Хірургія|Oral surgery) \|/i, "vydalennya-zubiv", "dental-surgery"],
  [/\| (Брекети керамічні|Постановка керамічної|Ceramic braces)/i, "keramichni-brekety", "ceramic-braces"],
  [/\| (Брекети самолігуючі|Self-ligating)/i, "samolihuiuchi-brekety", "self-ligating-braces"],
  [/\| (Брекети \(одна|Постановка металевої|Braces \(one|Metal braces)/i, "metalevi-brekety", "metal-braces"],
  [/^(Ортодонтія|Orthodontics) \|/i, "vypravlennya-prikusu", "bite-correction"],
  [/(вінір|veneer)/i, "keramichni-viniry", "ceramic-veneers"],
  [/(метало-керамічна|Metal-ceramic)/i, "metalo-keramichni-koronky", "porcelain-fused-to-metal-crowns"],
  [/(Коронка керамічна|Ceramic crown)/i, "keramichni-koronky", "ceramic-dental-crowns"],
  [/(імплант|implant)/i, "implantaciya-zubiv", "dental-implants"],
  [/(Відбілювання|whitening)/i, "vidbiliuvannia-zubiv", "teeth-whitening"],
  [/(Закис азоту|Nitrous|наркоз|anaesthesia)/i, "likuvannya-pid-narkozom", "treatment-under-anesthesia"],
  [/(рентген|X-ray)/i, "kt-zubiv", "dental-ct"],
  [/(консультац|consultation|огляд|check-up)/i, "konsultaciya-stomatologa", "dental-consultation"],
];

/** Шлях сторінки послуги для рядка прайсу або null, якщо правила немає. */
export const priceRowServicePath = (head: string, row: string, isEn: boolean): string | null => {
  const text = `${head} | ${row}`;
  const rule = RULES.find(([rx]) => rx.test(text)) || RULES.find(([rx]) => rx.test(head));
  if (!rule) return null;
  return isEn ? `/en/services/${rule[2]}` : `/ua/services/${rule[1]}`;
};
