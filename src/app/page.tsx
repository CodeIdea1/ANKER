import AnkerColor from "./sections/AnkerColor";
import HeroSection from "./sections/HeroSection";
import InsuranceMadeEasy from "./sections/InsuranceMadeEasy";
import Products from "./sections/Products";
import RameAdvisor from "./sections/RameAdvisor";
import SpeedyDelivery from "./sections/SpeedyDelivery";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <InsuranceMadeEasy />
      <SpeedyDelivery />
      <Products />
   <AnkerColor/>
      <RameAdvisor />
    </div>
  );
}
  