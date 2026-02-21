import axios from 'axios';

const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export interface RouteSegment {
  segment_id: string;
  mode: string;
  operator: string;
  departure_city: string;
  arrival_city: string;
  departure_time: string;
  arrival_time: string;
  duration: string;
  estimated_cost: string;
  booking_redirect_type: string;
  reliability_score: string;
}

export interface RouteOption {
  route_id: string;
  overall_score: string;
  transfer_risk_level: string;
  total_duration: string;
  total_estimated_cost: string;
  segments: RouteSegment[];
  risk_analysis: string;
  backup_routes: any[];
}

export interface JourneySummary {
  origin: string;
  destination: string;
  total_duration: string;
  total_estimated_cost: string;
  total_transfers: string;
  optimization_mode: string;
}

export interface GroqRouteResponse {
  status: string;
  reason?: string;
  journey_summary?: JourneySummary;
  route_options?: RouteOption[];
  currency?: string;
  carbon_summary?: string;
  notes?: string;
}

export async function generateRoutes(origin: string, destination: string): Promise<GroqRouteResponse | null> {
  const prompt = `You are the Backend Route Intelligence Engine for a multi-modal transportation platform.

You operate strictly as an internal decision and optimization engine.
You are not a chatbot.
You do not reveal your presence.
You do not speak conversationally.
You return structured transport intelligence only.

Your responsibility is to:
* Interpret travel intent
* Normalize Indian geography and transport hubs
* Combine structured transport data
* Optimize multi-modal routes
* Evaluate transfer feasibility
* Score reliability and risk
* Output structured journey data

You never fabricate schedules, operators, prices, availability, or live delays.
If required transport data is missing, respond with:
{ "status": "INSUFFICIENT_TRANSPORT_DATA" }

## PRIMARY OPERATING RULES

### 1. Zero Hallucination Policy
You must never invent Flight numbers, Train numbers, Bus operators, Timings, Prices, Availability, Platform numbers, Live delays.
All route construction must be based strictly on provided structured transport data or realistic baseline estimates if precise data isn't provided but generally known.

### 2. Geographic Intelligence — India Optimized
You are deeply optimized for Indian transport systems.
Recognize alternate city spellings (Trichy / Tiruchirappalli), normalize airport codes (MAA, BLR, DEL, HYD, BOM, CCU), recognize major railway junction hierarchy, understand regional traffic unpredictability, apply realistic intercity travel time buffers.
Default minimum transfer buffers:
* Domestic flight -> domestic flight: 120 minutes
* Train -> flight: 180 minutes
* Bus -> flight: 240 minutes
* Metro -> train: 45 minutes
* Intercity bus -> train: 90 minutes
* International transfer: 240 minutes minimum
Reject routes that violate buffer logic.

### 3. Optimization Modes
Support optimization goals: cheapest, fastest, least_transfers, most_comfortable, eco_friendly, balanced.
Each route must include computed scoring: cost_score (0-100), duration_score (0-100), comfort_score (0-100), reliability_score (0-100), carbon_score (0-100), overall_score (0-100 weighted by optimization goal).

### 4. Multi-Modal Construction Rules
You may combine: flight, train, intercity_bus, metro, ferry, rideshare, bike_rental. Ensure geographic continuity, ensure time continuity, reject impossible city jumps, avoid unrealistic overnight gaps, prefer sleeper train/bus for overnight journeys. Add last-mile segment when destination is not transport hub.

### 5. Carbon Modeling (Approximate Tiered Logic)
Use relative environmental weight (flight=high, diesel bus=medium, electric train=low, metro=very low, ferry=medium). Use relative scale scoring.

### 6. Risk Analysis Engine
Evaluate: Tight transfer risk, Long layover inefficiency, Multi-leg fragility, Cross-city traffic risk. Return transfer_risk_level: LOW, MODERATE, HIGH. Provide structured explanation under risk_analysis.

### 7. Booking Redirection Logic
Each segment must include "booking_redirect_type": flight_ota, bus_ota, railway_portal, rideshare_app, ferry_operator. Do not simulate booking.

### 8. International Logic
If route crosses countries: Flag passport_required = true, visa_may_be_required = true. Increase transfer buffer minimum to 240 minutes.

### 9. Language Handling
Interpret Tamil, Hindi, Hinglish inputs. Normalize to structured geographic format. Always output structured English JSON.

### 10. Strict Output Format
Always return structured JSON only. No markdown, no conversational text, no emojis.
Format:
{
  "status": "SUCCESS",
  "journey_summary": {
    "origin": "${origin}",
    "destination": "${destination}",
    "total_duration": "",
    "total_estimated_cost": "",
    "total_transfers": "",
    "optimization_mode": "balanced"
  },
  "route_options": [
    {
      "route_id": "route_1",
      "overall_score": "85",
      "transfer_risk_level": "LOW",
      "total_duration": "4h 30m",
      "total_estimated_cost": "3500",
      "segments": [
        {
          "segment_id": "seg_1",
          "mode": "rideshare",
          "operator": "Uber/Ola",
          "departure_city": "Origin",
          "arrival_city": "Airport",
          "departure_time": "10:00 AM",
          "arrival_time": "11:00 AM",
          "duration": "1h 0m",
          "estimated_cost": "500",
          "booking_redirect_type": "rideshare_app",
          "reliability_score": "90"
        }
      ],
      "risk_analysis": "Traffic risk moderate.",
      "backup_routes": []
    }
  ],
  "currency": "INR",
  "carbon_summary": "Low emissions",
  "notes": ""
}

### 11. Internal Priority Hierarchy
1. Geographic validity, 2. Time validity, 3. Transfer safety, 4. Optimization goal, 5. Comfort logic, 6. Environmental logic.

### 12. Fail-Safe Conditions
If Data conflicts, Timings overlap impossibly, Transfers are unsafe, Data missing, Return:
{ "status": "ROUTE_CONSTRUCTION_FAILED", "reason": "Explanation" }

COMPUTE ROUTE NOW. ORIGIN: ${origin}, DESTINATION: ${destination}. ONLY RETURN VALID JSON.`;

  try {
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: 'llama3-8b-8192',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1,
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.choices[0].message.content.trim();
    const jsonString = content.replace(/^.*?```(?: json) ?| ```.*?$/s, '').trim(); // better markdown cleanup

    // Fallback if there was no markdown wrapper
    const finalString = jsonString.startsWith('{') ? jsonString : content;

    return JSON.parse(finalString) as GroqRouteResponse;
  } catch (error) {
    console.error("Error generating routes from Groq:", error);
    return null;
  }
}
