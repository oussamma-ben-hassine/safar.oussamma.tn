export interface SiteSettings {
  registration_url: string;
  registration_label: string;
  registration_enabled: string;
  registration_open_new_tab: string;
  registration_closed_message: string;
  helloasso_url: string;
  announcement_banner: string;
  contact_email: string;
  contact_address: string;
  instagram_url: string;
}

export interface Workshop {
  id: number;
  title: string;
  category: string;
  description: string;
  schedule: string;
  location: string;
  price_label: string;
  registration_url: string;
  is_active: boolean;
  sort_order: number;
}

export interface PublicSiteData {
  association: {
    name: string;
    rna: string;
    founded: string;
    city: string;
    domain: string;
  };
  settings: SiteSettings;
  workshops: Workshop[];
}

export interface AdminUser {
  email: string;
  name: string;
  role: string;
}
