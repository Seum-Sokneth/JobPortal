import { useState } from "react"
import HeroSection, { type HeroSearchFilters } from "./Hero"
import TrustedCompanies from "../components/TrustedCompanies"
import JobListSection from "../components/JobListSection"

function Home() {
  const [searchFilters, setSearchFilters] = useState<HeroSearchFilters>({
    keyword: "",
    location: "",
    category: "",
  })

  const handleSearch = (filters: HeroSearchFilters) => {
    setSearchFilters(filters)
    window.requestAnimationFrame(() => {
      document.getElementById('job-listings')?.scrollIntoView({ behavior: 'smooth' })
    })
  }

  return (
    <main>
      <HeroSection onSearch={handleSearch} />
      <TrustedCompanies />
      <JobListSection searchFilters={searchFilters} />
    </main>
  )
}

export default Home
