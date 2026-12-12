import type { SupportedLanguage } from '@/src/utils/portfolio';

export interface CountryOption {
  code: string;
  name: string;
  searchTokens: string;
}

// Complete ISO 3166-1 alpha-2 country & territory codes (195 sovereign UN states + Taiwan & major territories)
const COUNTRY_DEFINITIONS: ReadonlyArray<readonly [string, string, string]> = [
  ['AF', 'Afghanistan', 'Afganistan'],
  ['AL', 'Albania', 'Albania'],
  ['DZ', 'Algeria', 'Aljazair'],
  ['AD', 'Andorra', 'Andorra'],
  ['AO', 'Angola', 'Angola'],
  ['AG', 'Antigua and Barbuda', 'Antigua dan Barbuda'],
  ['AR', 'Argentina', 'Argentina'],
  ['AM', 'Armenia', 'Armenia'],
  ['AU', 'Australia', 'Australia'],
  ['AT', 'Austria', 'Austria'],
  ['AZ', 'Azerbaijan', 'Azerbaijan'],
  ['BS', 'Bahamas', 'Bahama'],
  ['BH', 'Bahrain', 'Bahrain'],
  ['BD', 'Bangladesh', 'Bangladesh'],
  ['BB', 'Barbados', 'Barbados'],
  ['BY', 'Belarus', 'Belarus'],
  ['BE', 'Belgium', 'Belgia'],
  ['BZ', 'Belize', 'Belize'],
  ['BJ', 'Benin', 'Benin'],
  ['BT', 'Bhutan', 'Bhutan'],
  ['BO', 'Bolivia', 'Bolivia'],
  ['BA', 'Bosnia and Herzegovina', 'Bosnia dan Herzegovina'],
  ['BW', 'Botswana', 'Botswana'],
  ['BR', 'Brazil', 'Brasil'],
  ['BN', 'Brunei Darussalam', 'Brunei Darussalam'],
  ['BG', 'Bulgaria', 'Bulgaria'],
  ['BF', 'Burkina Faso', 'Burkina Faso'],
  ['BI', 'Burundi', 'Burundi'],
  ['CV', 'Cabo Verde', 'Tanjung Verde'],
  ['KH', 'Cambodia', 'Kamboja'],
  ['CM', 'Cameroon', 'Kamerun'],
  ['CA', 'Canada', 'Kanada'],
  ['CF', 'Central African Republic', 'Republik Afrika Tengah'],
  ['TD', 'Chad', 'Chad'],
  ['CL', 'Chile', 'Chili'],
  ['CN', 'China', 'Tiongkok'],
  ['CO', 'Colombia', 'Kolombia'],
  ['KM', 'Comoros', 'Komoro'],
  ['CG', 'Congo', 'Kongo'],
  ['CD', 'Congo (Democratic Republic)', 'Republik Demokratik Kongo'],
  ['CR', 'Costa Rica', 'Kosta Rika'],
  ['CI', "Cote d'Ivoire", 'Pantai Gading'],
  ['HR', 'Croatia', 'Kroasia'],
  ['CU', 'Cuba', 'Kuba'],
  ['CY', 'Cyprus', 'Siprus'],
  ['CZ', 'Czechia', 'Ceko'],
  ['DK', 'Denmark', 'Denmark'],
  ['DJ', 'Djibouti', 'Jibuti'],
  ['DM', 'Dominica', 'Dominika'],
  ['DO', 'Dominican Republic', 'Republik Dominika'],
  ['EC', 'Ecuador', 'Ekuador'],
  ['EG', 'Egypt', 'Mesir'],
  ['SV', 'El Salvador', 'El Salvador'],
  ['GQ', 'Equatorial Guinea', 'Guinea Khatulistiwa'],
  ['ER', 'Eritrea', 'Eritrea'],
  ['EE', 'Estonia', 'Estonia'],
  ['SZ', 'Eswatini', 'Eswatini'],
  ['ET', 'Ethiopia', 'Etiopia'],
  ['FJ', 'Fiji', 'Fiji'],
  ['FI', 'Finland', 'Finlandia'],
  ['FR', 'France', 'Prancis'],
  ['GA', 'Gabon', 'Gabon'],
  ['GM', 'Gambia', 'Gambia'],
  ['GE', 'Georgia', 'Georgia'],
  ['DE', 'Germany', 'Jerman'],
  ['GH', 'Ghana', 'Ghana'],
  ['GR', 'Greece', 'Yunani'],
  ['GD', 'Grenada', 'Grenada'],
  ['GT', 'Guatemala', 'Guatemala'],
  ['GN', 'Guinea', 'Guinea'],
  ['GW', 'Guinea-Bissau', 'Guinea-Bissau'],
  ['GY', 'Guyana', 'Guyana'],
  ['HT', 'Haiti', 'Haiti'],
  ['VA', 'Holy See', 'Vatikan'],
  ['HN', 'Honduras', 'Honduras'],
  ['HK', 'Hong Kong', 'Hong Kong'],
  ['HU', 'Hungary', 'Hungaria'],
  ['IS', 'Iceland', 'Islandia'],
  ['IN', 'India', 'India'],
  ['ID', 'Indonesia', 'Indonesia'],
  ['IR', 'Iran', 'Iran'],
  ['IQ', 'Iraq', 'Irak'],
  ['IE', 'Ireland', 'Irlandia'],
  ['IL', 'Israel', 'Israel'],
  ['IT', 'Italy', 'Italia'],
  ['JM', 'Jamaica', 'Jamaika'],
  ['JP', 'Japan', 'Jepang'],
  ['JO', 'Jordan', 'Yordania'],
  ['KZ', 'Kazakhstan', 'Kazakhstan'],
  ['KE', 'Kenya', 'Kenya'],
  ['KI', 'Kiribati', 'Kiribati'],
  ['KP', 'Korea (North)', 'Korea Utara'],
  ['KR', 'Korea (South)', 'Korea Selatan'],
  ['KW', 'Kuwait', 'Kuwait'],
  ['KG', 'Kyrgyzstan', 'Kirgizstan'],
  ['LA', 'Laos', 'Laos'],
  ['LV', 'Latvia', 'Latvia'],
  ['LB', 'Lebanon', 'Lebanon'],
  ['LS', 'Lesotho', 'Lesotho'],
  ['LR', 'Liberia', 'Liberia'],
  ['LY', 'Libya', 'Libya'],
  ['LI', 'Liechtenstein', 'Liechtenstein'],
  ['LT', 'Lithuania', 'Lituania'],
  ['LU', 'Luxembourg', 'Luksemburg'],
  ['MO', 'Macao', 'Makau'],
  ['MG', 'Madagascar', 'Madagaskar'],
  ['MW', 'Malawi', 'Malawi'],
  ['MY', 'Malaysia', 'Malaysia'],
  ['MV', 'Maldives', 'Maladewa'],
  ['ML', 'Mali', 'Mali'],
  ['MT', 'Malta', 'Malta'],
  ['MH', 'Marshall Islands', 'Kepulauan Marshall'],
  ['MR', 'Mauritania', 'Mauritania'],
  ['MU', 'Mauritius', 'Mauritius'],
  ['MX', 'Mexico', 'Meksiko'],
  ['FM', 'Micronesia', 'Mikronesia'],
  ['MD', 'Moldova', 'Moldova'],
  ['MC', 'Monaco', 'Monako'],
  ['MN', 'Mongolia', 'Mongolia'],
  ['ME', 'Montenegro', 'Montenegro'],
  ['MA', 'Morocco', 'Maroko'],
  ['MZ', 'Mozambique', 'Mozambik'],
  ['MM', 'Myanmar', 'Myanmar'],
  ['NA', 'Namibia', 'Namibia'],
  ['NR', 'Nauru', 'Nauru'],
  ['NP', 'Nepal', 'Nepal'],
  ['NL', 'Netherlands', 'Belanda'],
  ['NZ', 'New Zealand', 'Selandia Baru'],
  ['NI', 'Nicaragua', 'Nikaragua'],
  ['NE', 'Niger', 'Niger'],
  ['NG', 'Nigeria', 'Nigeria'],
  ['MK', 'North Macedonia', 'Makedonia Utara'],
  ['NO', 'Norway', 'Norwegia'],
  ['OM', 'Oman', 'Oman'],
  ['PK', 'Pakistan', 'Pakistan'],
  ['PW', 'Palau', 'Palau'],
  ['PS', 'Palestine', 'Palestina'],
  ['PA', 'Panama', 'Panama'],
  ['PG', 'Papua New Guinea', 'Papua Nugini'],
  ['PY', 'Paraguay', 'Paraguay'],
  ['PE', 'Peru', 'Peru'],
  ['PH', 'Philippines', 'Filipina'],
  ['PL', 'Poland', 'Polandia'],
  ['PT', 'Portugal', 'Portugal'],
  ['QA', 'Qatar', 'Qatar'],
  ['RO', 'Romania', 'Rumania'],
  ['RU', 'Russia', 'Rusia'],
  ['RW', 'Rwanda', 'Rwanda'],
  ['KN', 'Saint Kitts and Nevis', 'Saint Kitts dan Nevis'],
  ['LC', 'Saint Lucia', 'Saint Lucia'],
  ['VC', 'Saint Vincent and the Grenadines', 'Saint Vincent dan Grenadines'],
  ['WS', 'Samoa', 'Samoa'],
  ['SM', 'San Marino', 'San Marino'],
  ['ST', 'Sao Tome and Principe', 'Sao Tome dan Principe'],
  ['SA', 'Saudi Arabia', 'Arab Saudi'],
  ['SN', 'Senegal', 'Senegal'],
  ['RS', 'Serbia', 'Serbia'],
  ['SC', 'Seychelles', 'Seychelles'],
  ['SL', 'Sierra Leone', 'Sierra Leone'],
  ['SG', 'Singapore', 'Singapura'],
  ['SK', 'Slovakia', 'Slowakia'],
  ['SI', 'Slovenia', 'Slovenia'],
  ['SB', 'Solomon Islands', 'Kepulauan Solomon'],
  ['SO', 'Somalia', 'Somalia'],
  ['ZA', 'South Africa', 'Afrika Selatan'],
  ['SS', 'South Sudan', 'Sudan Selatan'],
  ['ES', 'Spain', 'Spanyol'],
  ['LK', 'Sri Lanka', 'Sri Lanka'],
  ['SD', 'Sudan', 'Sudan'],
  ['SR', 'Suriname', 'Suriname'],
  ['SE', 'Sweden', 'Swedia'],
  ['CH', 'Switzerland', 'Swiss'],
  ['SY', 'Syria', 'Suriah'],
  ['TW', 'Taiwan', 'Taiwan'],
  ['TJ', 'Tajikistan', 'Tajikistan'],
  ['TZ', 'Tanzania', 'Tanzania'],
  ['TH', 'Thailand', 'Thailand'],
  ['TL', 'Timor-Leste', 'Timor Leste'],
  ['TG', 'Togo', 'Togo'],
  ['TO', 'Tonga', 'Tonga'],
  ['TT', 'Trinidad and Tobago', 'Trinidad dan Tobago'],
  ['TN', 'Tunisia', 'Tunisia'],
  ['TR', 'Turkey', 'Turki'],
  ['TM', 'Turkmenistan', 'Turkmenistan'],
  ['TV', 'Tuvalu', 'Tuvalu'],
  ['UG', 'Uganda', 'Uganda'],
  ['UA', 'Ukraine', 'Ukraina'],
  ['AE', 'United Arab Emirates', 'Uni Emirat Arab'],
  ['GB', 'United Kingdom', 'Inggris Raya'],
  ['US', 'United States', 'Amerika Serikat'],
  ['UY', 'Uruguay', 'Uruguay'],
  ['UZ', 'Uzbekistan', 'Uzbekistan'],
  ['VU', 'Vanuatu', 'Vanuatu'],
  ['VE', 'Venezuela', 'Venezuela'],
  ['VN', 'Vietnam', 'Vietnam'],
  ['YE', 'Yemen', 'Yaman'],
  ['ZM', 'Zambia', 'Zambia'],
  ['ZW', 'Zimbabwe', 'Zimbabwe']
];

export const TOTAL_WORLD_COUNTRIES = COUNTRY_DEFINITIONS.length;

function getDisplayNamesForLanguage(language: SupportedLanguage): Intl.DisplayNames | null {
  try {
    const locale =
      language === 'zh-CN'
        ? 'zh-Hans'
        : language === 'id'
          ? 'id'
          : language === 'ja'
            ? 'ja'
            : language === 'ko'
              ? 'ko'
              : language === 'ru'
                ? 'ru'
                : 'en';
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      return new Intl.DisplayNames([locale], { type: 'region' });
    }
  } catch {
    // Fallback cleanly to bundled names
  }
  return null;
}

export function getCountryOptions(language: SupportedLanguage): CountryOption[] {
  const displayNames = getDisplayNamesForLanguage(language);

  const list = COUNTRY_DEFINITIONS.map(([code, nameEn, nameId]) => {
    const localized = displayNames?.of(code);
    const fallback = language === 'id' ? nameId : nameEn;
    const displayName =
      localized && localized !== code
        ? language === 'en'
          ? nameEn
          : localized
        : fallback;
    const searchTokens = `${code} ${nameEn} ${nameId} ${displayName}`.toLowerCase();
    return {
      code,
      name: displayName,
      searchTokens
    };
  });

  return list.sort((a, b) => a.name.localeCompare(b.name, language === 'zh-CN' ? 'zh' : language));
}

export function getCountryDisplayName(
  countryCode: string | undefined,
  language: SupportedLanguage
): string {
  if (!countryCode) return '';
  const normalized = countryCode.trim().toUpperCase();
  const def = COUNTRY_DEFINITIONS.find(([code]) => code === normalized);
  if (!def) return '';
  const displayNames = getDisplayNamesForLanguage(language);
  const localized = displayNames?.of(normalized);
  if (localized && localized !== normalized) {
    return language === 'en' ? def[1] : localized;
  }
  return language === 'id' ? def[2] : def[1];
}

export function filterCountryOptions(options: CountryOption[], query: string): CountryOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  return options.filter((opt) => opt.searchTokens.includes(q));
}
