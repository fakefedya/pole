export type LegalDetails = {
  registeredName: string | null;
  inn: string | null;
  ogrnip: string | null;
  registrationAuthority: string | null;
  registrationAddress: string | null;
  bankName: string | null;
  settlementAccount: string | null;
  correspondentAccount: string | null;
  bik: string | null;
  contactEmail: string;
  contactPhone: string;
};

export const legalDetails: LegalDetails = {
  registeredName: "Полевая Полина Антоновна",
  inn: "183111587143",
  ogrnip: "324784700122383",
  registrationAuthority: null,
  registrationAddress: null,
  bankName: null,
  settlementAccount: null,
  correspondentAccount: null,
  bik: null,
  contactEmail: "contacts@studiopole.ru",
  contactPhone: "+7 995 607-54-11",
};

export const getOperatorName = () =>
  legalDetails.registeredName ?? "Полевая Полина Антоновна";
