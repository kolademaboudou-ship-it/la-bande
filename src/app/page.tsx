import Hero from "@/components/home/Hero";
import Ticker from "@/components/home/Ticker";
import EventsGrid from "@/components/home/EventsGrid";
import LatestVideos from "@/components/home/LatestVideos";
import Crew from "@/components/home/Crew";
import FeaturedVideo from "@/components/home/FeaturedVideo";
import NextMeetup from "@/components/home/NextMeetup";
import WhatsAppSection from "@/components/home/WhatsAppSection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Ticker />
      <EventsGrid />
      <LatestVideos />
      <Crew />
      <FeaturedVideo />
      <NextMeetup />
      <WhatsAppSection />
    </>
  );
}
