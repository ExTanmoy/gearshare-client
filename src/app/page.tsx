import { HomeHero } from "@/components/home/home-hero";
import {
  HomeBenefits,
  HomeCategories,
} from "@/components/home/home-discovery";

export default function Page() {
  return (
    <>
      <HomeHero />
      <HomeCategories />
      <HomeBenefits />
    </>
  );
}
