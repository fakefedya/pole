export type LegalDetails = {
  registeredName: string | null;
  inn: string | null;
  ogrnip: string | null;
  bankName: string | null;
  settlementAccount: string | null;
  correspondentAccount: string | null;
  bik: string | null;
  contactEmail: string;
  contactPhone: string;
};

export const legalDetails: LegalDetails = {
  registeredName: "Индивидуальный предприниматель Полевая Полина Антоновна",
  inn: "183111587143",
  ogrnip: "324784700122383",
  bankName: 'ФИЛИАЛ "САНКТ-ПЕТЕРБУРГСКИЙ" АО "АЛЬФА-БАНК"',
  settlementAccount: "40802810032280006012",
  correspondentAccount: "30101810600000000786",
  bik: "044030786",
  contactEmail: "contacts@studiopole.ru",
  contactPhone: "+7 995 607-54-11",
};

export const getOperatorName = () =>
  legalDetails.registeredName ??
  "Индивидуальный предприниматель Полевая Полина Антоновна";
