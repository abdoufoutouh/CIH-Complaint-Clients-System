import { HiOutlineExclamationCircle, HiOutlineCheckCircle, HiOutlineTrendingUp } from "react-icons/hi";
import CardStat from "./CardStat";

export default function DashboardStats() {
  return (
    <div className="w-full flex flex-col md:flex-row gap-6 justify-center items-stretch">
      <CardStat
        icon={<HiOutlineExclamationCircle className="text-white text-2xl" />}
        title="Réclamations Actives"
        value="128"
        subtitle="En cours de traitement"
        gradient="from-[#004e9e] via-[#007bff] to-[#00a3e0]"
        accent="bg-[#007bff]"
        delay={0}
      />
      <CardStat
        icon={<HiOutlineCheckCircle className="text-white text-2xl" />}
        title="Réclamations Résolues"
        value="542"
        subtitle="Depuis le début du mois"
        gradient="from-[#007bff] via-[#00a3e0] to-[#6f7bf7]"
        accent="bg-[#00a3e0]"
        delay={100}
      />
      <CardStat
        icon={<HiOutlineTrendingUp className="text-white text-2xl" />}
        title="Taux de Résolution"
        value="81%"
        subtitle="Performance mensuelle"
        gradient="from-[#00a3e0] via-[#6f7bf7] to-[#a18fff]"
        accent="bg-[#6f7bf7]"
        delay={200}
      />
    </div>
  );
}