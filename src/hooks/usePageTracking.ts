import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getCookiePreferences, hasGivenConsent } from "@/components/CookieConsent";

// Generate or retrieve session ID
const getSessionId = () => {
  let sessionId = sessionStorage.getItem("session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("session_id", sessionId);
  }
  return sessionId;
};

// Get device and browser info
const getDeviceInfo = () => {
  const ua = navigator.userAgent;
  let deviceType = "desktop";
  if (/mobile/i.test(ua)) deviceType = "mobile";
  if (/tablet/i.test(ua)) deviceType = "tablet";
  
  let browser = "unknown";
  if (ua.includes("Chrome")) browser = "Chrome";
  else if (ua.includes("Firefox")) browser = "Firefox";
  else if (ua.includes("Safari")) browser = "Safari";
  else if (ua.includes("Edge")) browser = "Edge";
  
  return { deviceType, browser };
};

// Check if analytics tracking is allowed
const isAnalyticsAllowed = (): boolean => {
  if (!hasGivenConsent()) return false;
  const prefs = getCookiePreferences();
  return prefs?.analytics === true;
};

export const usePageTracking = () => {
  const location = useLocation();
  const startTimeRef = useRef<number>(Date.now());
  const previousPathRef = useRef<string>("");
  const [analyticsEnabled, setAnalyticsEnabled] = useState(isAnalyticsAllowed);

  // Listen for cookie consent changes
  useEffect(() => {
    const handleConsentUpdate = () => {
      setAnalyticsEnabled(isAnalyticsAllowed());
    };

    window.addEventListener("cookieConsentUpdated", handleConsentUpdate);
    return () => window.removeEventListener("cookieConsentUpdated", handleConsentUpdate);
  }, []);

  useEffect(() => {
    // Only track if user has consented to analytics
    if (!analyticsEnabled) return;

    const trackPageVisit = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const currentTime = Date.now();
      const duration = Math.floor((currentTime - startTimeRef.current) / 1000);

      // Track previous page if exists
      if (previousPathRef.current && duration > 0) {
        const { deviceType, browser } = getDeviceInfo();
        
        await supabase.from("user_analytics").insert({
          user_id: user.id,
          session_id: getSessionId(),
          page_url: previousPathRef.current,
          page_title: document.title,
          visit_duration: duration,
          device_type: deviceType,
          browser: browser,
          referrer: document.referrer || null,
        });
      }

      // Update refs for next page
      previousPathRef.current = location.pathname;
      startTimeRef.current = currentTime;
    };

    trackPageVisit();
  }, [location.pathname, analyticsEnabled]);

  // Track on unmount/page close
  useEffect(() => {
    if (!analyticsEnabled) return;

    const handleBeforeUnload = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !previousPathRef.current) return;

      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (duration > 0) {
        const { deviceType, browser } = getDeviceInfo();
        
        await supabase.from("user_analytics").insert({
          user_id: user.id,
          session_id: getSessionId(),
          page_url: previousPathRef.current,
          page_title: document.title,
          visit_duration: duration,
          device_type: deviceType,
          browser: browser,
          referrer: document.referrer || null,
        });
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [analyticsEnabled]);
};
