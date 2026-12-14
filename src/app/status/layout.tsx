import React from "react";
import type { Metadata } from "next";

// Generate metadata with a timestamp to prevent caching
export async function generateMetadata(): Promise<Metadata> {
  const timestamp = Date.now();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.lowest.pro";
  
  // Ensure the API URL doesn't have a trailing slash
  const formattedApiUrl = apiUrl.endsWith('/') ? apiUrl.slice(0, -1) : apiUrl;
  
  // Create an absolute URL for the image
  const imageUrl = `${formattedApiUrl}/status/image?t=${timestamp}`;
  
  return {
    title: "System Status - lowest",
    description: "Check the current status of lowest's services and systems",
    openGraph: {
      title: "lowest - System Status",
      description: "Check the current status of lowest's services and systems",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 400,
          alt: "lowest System Status",
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "lowest - System Status",
      description: "Check the current status of lowest's services and systems",
      images: [imageUrl],
    },
    // Add refresh metadata to prevent caching
    other: {
      "refresh": "30",
    },
  };
}

export default function StatusLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
