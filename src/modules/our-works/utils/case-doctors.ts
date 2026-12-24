import { gql } from "@apollo/client";

interface CaseDoctorsSource {
  /** slug (UA) послуг, з яких беремо привʼязаних лікарів. */
  services: string[];
  /** slug (UA) лікарів, які проводять таке лікування, але до послуги в адмінці не привʼязані. */
  doctors: string[];
}

const CHILD_ANAESTHESIA: CaseDoctorsSource = {
  services: ["likuvannia-zubiv-pid-narkozom-u-ditei"],
  doctors: ["poberezhnyk-olha"],
};

/**
 * Хто в клініці проводить лікування, показане в кейсі. Це не автори конкретної роботи.
 * Ключ - slug (UA) кейсу; кейс без запису показується без блоку лікарів.
 */
const CASE_DOCTORS: Record<string, CaseDoctorsSource> = {
  "dytiachyi-protez-pislia-vydalennia-riztsiv": { services: [], doctors: ["poberezhnyk-olha"] },
  "kompleksne-likuvannia-molochnykh-zubiv": CHILD_ANAESTHESIA,
  "likuvannia-14-molochnykh-zubiv-pid-narkozom": { services: [], doctors: ["kharchenko-maryna"] },
  "likuvannia-kariiesu-perednikh-zubiv-u-dytyny": CHILD_ANAESTHESIA,
  "likuvannia-kariiesu-ta-restavratsiia-molochnykh-zubiv": CHILD_ANAESTHESIA,
  "restavratsiia-molochnykh-zubiv-pid-narkozom": CHILD_ANAESTHESIA,
  "vstanovlennia-keramichnoi-koronky": { services: ["keramichni-koronky"], doctors: [] },
  "vyrivniuvannia-zubiv-breketamy-u-dytyny": { services: ["metalevi-brekety"], doctors: [] },
};

export const caseDoctorsSource = (caseSlug?: string | null) => (caseSlug ? CASE_DOCTORS[caseSlug] : undefined);

export interface CaseDoctor {
  id: string;
  name: string;
  name_en?: string | null;
  image?: string | null;
  slug?: string | null;
  slug_en?: string | null;
  categories: { category: { id: string; title: string; title_en?: string | null } }[];
}

export interface CaseDoctorsData {
  services: { id: string; personnel_services: { id: string; personnel: CaseDoctor | null }[] }[];
  personnel: CaseDoctor[];
}

export const GET_CASE_DOCTORS = gql`
  fragment CaseDoctorFields on personnel {
    id
    name
    name_en
    image
    slug
    slug_en
    categories { category { id title title_en } }
  }
  query GetCaseDoctors($services: [String!]!, $doctors: [String!]!) {
    services(where: { slug: { _in: $services } }) {
      id
      personnel_services { id personnel { ...CaseDoctorFields } }
    }
    personnel(where: { slug: { _in: $doctors } }) { ...CaseDoctorFields }
  }
`;

/** Лікарі послуг і додані вручну, без повторів. */
export const caseDoctorsList = (data?: CaseDoctorsData): CaseDoctor[] => {
  const all = [
    ...(data?.services ?? []).flatMap((service) => service.personnel_services.map((item) => item.personnel)),
    ...(data?.personnel ?? []),
  ].filter((doctor): doctor is CaseDoctor => Boolean(doctor));
  return Array.from(new Map(all.map((doctor) => [doctor.id, doctor])).values());
};
