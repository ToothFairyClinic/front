import { FC } from "react";
import { useQuery } from "@apollo/client";
import { useTranslation } from "react-i18next";
import { Link } from "@app/common/router/router";
import { categoriesLine } from "@app/common/utils/doctor-format";
import { doctorPath } from "@app/common/utils/doctors-path";
import { SectionHeading } from "@app/modules/main/components/section-heading/section-heading.component";
import { CaseDoctorsData, GET_CASE_DOCTORS, caseDoctorsList, caseDoctorsSource } from "../../utils/case-doctors";

const photoUrl = (publicId: string) =>
  `https://res.cloudinary.com/dc7d3byxg/image/upload/w_128,h_128,f_auto,q_auto,c_fill,g_face/${publicId}`;

/** Лікарі клініки, які проводять лікування, показане в кейсі, з посиланнями на їхні сторінки. */
export const CaseDoctors: FC<{ caseSlug?: string | null }> = ({ caseSlug }) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const lang = isEn ? "en" : "ua";
  const source = caseDoctorsSource(caseSlug);
  const { data } = useQuery<CaseDoctorsData>(GET_CASE_DOCTORS, { variables: source, skip: !source });
  const doctors = caseDoctorsList(data);

  if (!doctors.length) return null;

  return (
    <section aria-labelledby="case-doctors-title" className="flex flex-col gap-6">
      <SectionHeading id="case-doctors-title" title={t("Таке лікування в клініці проводять")} />
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 list-none p-0">
        {doctors.map((doctor) => {
          const name = (isEn && doctor.name_en) || doctor.name;
          const slug = (isEn && doctor.slug_en) || doctor.slug || doctor.id;
          return (
            <li key={doctor.id}>
              <Link
                to={doctorPath(lang, slug)}
                className="h-full flex items-center gap-4 bg-white dark:bg-white/5 p-4 rounded-2xl border border-black/5 dark:border-white/10 shadow-sm hover:shadow-md transition-shadow"
              >
                {doctor.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoUrl(doctor.image)}
                    width={64}
                    height={64}
                    alt={name}
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-paleOlive flex items-center justify-center text-gray-500 font-bold">
                    {name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-base font-semibold text-darkGray dark:text-white">{name}</div>
                  <div className="text-sm text-darkGray/70 dark:text-gray-400">
                    {categoriesLine(doctor.categories, isEn) || t("Лікар-стоматолог")}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
