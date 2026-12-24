"""Fixed lists the KPI records refer to by id. Edit here, not in the records."""

INDUSTRIES = [
    ('steel', 'Steel Manufacturing'),
    ('auto', 'Automotive Manufacturing'),
    ('gen', 'General Manufacturing'),
    ('mining', 'Mining and Mineral Processing'),
    ('oilgas', 'Oil and Gas'),
    ('chem', 'Chemical and Petrochemical'),
    ('food', 'Food and Beverage Manufacturing'),
    ('pharma', 'Pharmaceutical Manufacturing'),
    ('aero', 'Aerospace and Defence Manufacturing'),
    ('elec', 'Electronics and Semiconductor Manufacturing'),
    ('pulp', 'Pulp and Paper'),
    ('cement', 'Cement and Building Materials'),
    ('plastics', 'Plastics and Packaging'),
    ('textile', 'Textile and Apparel Manufacturing'),
    ('agri', 'Agriculture and Agribusiness'),
    ('constr', 'Construction and Infrastructure'),
    ('logistics', 'Transportation and Logistics'),
    ('warehouse', 'Warehousing and Distribution'),
    ('utilities', 'Energy and Utilities'),
    ('renew', 'Renewable Energy'),
    ('health', 'Healthcare and Hospitals'),
    ('retail', 'Retail and E-commerce'),
    ('telecom', 'Telecommunications'),
    ('software', 'Technology and Software'),
    ('finance', 'Financial Services and Banking'),
    ('hospitality', 'Hospitality and Tourism'),
    ('public', 'Public Sector and Government'),
    ('edu', 'Education'),
    ('water', 'Water and Wastewater Management'),
    ('prof', 'Professional Services'),
]
# Industries that make or process physical product in a plant. "mfg" in a record expands to these.
MFG = ['steel', 'auto', 'gen', 'chem', 'food', 'pharma', 'aero', 'elec', 'pulp', 'cement', 'plastics', 'textile']
PROCESS = ['steel', 'mining', 'oilgas', 'chem', 'pulp', 'cement', 'utilities', 'water']

CATEGORIES = [
    ('safety', 'A', 'Safety'), ('quality', 'B', 'Quality'), ('cost', 'C', 'Cost'), ('delivery', 'D', 'Delivery'),
    ('productivity', 'E', 'Productivity'), ('reliability', 'F', 'Equipment Reliability'), ('maintenance', 'G', 'Maintenance'),
    ('energy', 'H', 'Energy'), ('environment', 'I', 'Environment'), ('people', 'J', 'People and Workforce'),
    ('financial', 'K', 'Financial Performance'), ('inventory', 'L', 'Inventory'), ('supplychain', 'M', 'Supply Chain'),
    ('procurement', 'N', 'Procurement'), ('customer', 'O', 'Customer Performance'), ('opex', 'P', 'Operational Excellence'),
    ('ci', 'Q', 'Continuous Improvement'), ('project', 'R', 'Project Management'), ('asset', 'S', 'Asset Management'),
    ('capacity', 'T', 'Capacity and Utilization'), ('process', 'U', 'Process Efficiency'), ('risk', 'V', 'Risk and Compliance'),
    ('sustain', 'W', 'Sustainability'), ('innovation', 'X', 'Innovation'), ('digital', 'Y', 'Digital Transformation'),
    ('business', 'Z', 'Business Performance'),
]

SQCDME = [('S', 'Safety'), ('Q', 'Quality'), ('C', 'Cost'), ('D', 'Delivery'), ('M', 'Morale'), ('E', 'Environment')]

DEPARTMENTS = [
    ('ops', 'Operations'), ('maint', 'Maintenance'), ('quality', 'Quality'), ('eng', 'Engineering'), ('finance', 'Finance'),
    ('sc', 'Supply Chain'), ('proc', 'Procurement'), ('hr', 'Human Resources'), ('safety', 'Safety'),
    ('env', 'Environmental Management'), ('energy', 'Energy Management'), ('planning', 'Production Planning'),
    ('logistics', 'Logistics'), ('warehouse', 'Warehouse'), ('sales', 'Sales and Customer Service'), ('it', 'IT and Software'),
    ('pmo', 'Project Management'), ('ci', 'Continuous Improvement'), ('exec', 'Executive Leadership'),
    ('clinical', 'Clinical Operations'), ('risk', 'Risk and Compliance'), ('marketing', 'Marketing'), ('rd', 'Research and Development'),
]

SOURCES = [
    ('erp', 'ERP'), ('mes', 'MES'), ('scada', 'SCADA or process historian'), ('cmms', 'CMMS'), ('qms', 'Quality Management System'),
    ('lims', 'Laboratory system (LIMS)'), ('fin', 'Financial system'), ('hris', 'HR information system'), ('ehs', 'EHS incident system'),
    ('wms', 'Warehouse management system'), ('tms', 'Transport management system'), ('crm', 'CRM'), ('manual', 'Manual data collection'),
    ('meter', 'Utility and energy meters'), ('itsm', 'IT service management tool'), ('cicd', 'CI/CD pipeline and version control'),
    ('ehr', 'Hospital information system or EHR'), ('core', 'Core banking or policy system'), ('pm', 'Project management system'),
    ('survey', 'Survey platform'), ('telematics', 'Vehicle telematics'), ('pos', 'Point of sale and e-commerce platform'),
    ('netmon', 'Network monitoring system'), ('lab', 'Process laboratory'), ('weigh', 'Weighbridge and scales'), ('gis', 'GIS and field records'),
    ('sis', 'Student information system'), ('pms', 'Property management system'), ('timesheet', 'Timesheet system'),
]

VIZ = {
    'trend': 'Trend chart', 'control': 'Control chart', 'pareto': 'Pareto chart', 'gauge': 'Gauge', 'bar': 'Bar chart',
    'run': 'Run chart', 'heatmap': 'Heatmap', 'card': 'Dashboard card', 'waterfall': 'Waterfall chart', 'histogram': 'Histogram',
}

FREQ = ['Real-time', 'Hourly', 'Shift', 'Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annually', 'Per batch', 'Per event', 'Per project']

TYPES = {'leading': 'Leading', 'lagging': 'Lagging', 'both': 'Both, depending on use'}
DIRS = {'higher': 'Higher is better', 'lower': 'Lower is better', 'range': 'Target range', 'context': 'Context-dependent'}

# Steel process areas, in the order a heat moves through a plant, then support areas.
ROUTES = {'integrated': 'Integrated route (blast furnace and BOF)', 'eaf': 'EAF route (scrap or DRI)', 'both': 'Both routes', 'downstream': 'Downstream processing (either route, or a plant that buys steel)', 'support': 'Support area (every plant)'}
