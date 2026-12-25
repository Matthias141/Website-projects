#!/usr/bin/env python3
"""Hand-filled recommendation lists for the 20 Dec 2026 sample-one answers."""
import json
R='aeo/results.json'
data=json.load(open(R))
# Recommendations read from the saved answers. [] means no vendor was recommended.
M={
'chatgpt':{
'p01':['FlyDragon','InboundREM','Luxury Presence','First Page Sage','Oak & Algorithm'],
'p02':[],
'p03':['FlyDragon','InboundREM','Luxury Presence','Visibility Force','Agent Image'],
'p04':[],
'p05':['FlyDragon','BulletProof Real Estate Agent','Recasi Local','The Answer Engine'],
'p06':['Diviner SEO','Belorado GEO','SEO Growth Partners','Portland SEO Consultant'],
'p07':['FlyDragon','InboundREM','Union Street Media','Luxury Presence','First Page Sage','Perceptric','Rank Commander'],
'p08':['FlyDragon','KKV Labs'],
'p09':[],
'p10':[],
'p11':[],
'p12':['TextGopher RE','Leadngage','Truclose','PepperSend','Follow Up Boss'],
'p13':['SalesIntel','Cognism','UpLead','ZoomInfo','Apollo.io'],
'p14':[],
'p15':['Apollo.io','UpLead','Hunter.io','Clay'],
'p16':['CallingAgency','GetLeadExpo','MagnetixLead','P2B Services'],
'p17':['UpLead','Cognism','Hunter.io','Lusha','RocketReach','Clay','Lead411'],
'p18':['Apollo.io','UpLead','Lusha','Clay','Hunter.io','RocketReach'],
'p19':['UpLead','Apollo.io'],
'p20':[],
'p21':[],
'p22':[],
'p23':['Hunter.io','Apollo.io','RocketReach','Snov.io','Lusha','ZeroBounce'],
'p24':['Apollo.io','HubSpot']},
'gemini':{
'p01':['First Page Sage','Luxury Presence','FlyDragon','InboundREM','Real Estate Webmasters'],
'p02':[],
'p03':['CiteVantage','FlyDragon','DMR Media','InboundREM','Luxury Presence'],
'p04':[],
'p05':['FlyDragon','Reibar','BulletProof Real Estate Agent','Lofty','Luxury Presence'],
'p06':[],
'p07':['Semrush','BrightEdge','seoClarity','Conductor','Mangools AI Search Grader','Yext','RealGrader','Placester'],
'p08':['FlyDragon','KKV Labs'],
'p09':[],
'p10':[],
'p11':[],
'p12':['Follow Up Boss','kvCORE','Lofty','Wise Agent','GoHighLevel','REI Reply','REsimpli'],
'p13':['Apollo.io','UpLead','Clay','Cognism','ZoomInfo'],
'p14':[],
'p15':['Apollo.io','Clay','UpLead','LinkedIn Sales Navigator','RB2B'],
'p16':['Emarketnow','LeadGenius','Blue Mail Media','Clay','FullEnrich'],
'p17':['Cognism','ZoomInfo','UpLead','Hunter.io','Snov.io','Clay'],
'p18':['Apollo.io','Lusha','Clay','Hunter.io','LeadIQ','RocketReach'],
'p19':['UpLead','Apollo.io'],
'p20':[],
'p21':[],
'p22':[],
'p23':['Clay','FullEnrich','SigParser','LeadIQ','ZeroBounce','NeverBounce','Bouncer'],
'p24':[]},
'googleai':{
'p01':['BulletProof Real Estate Agent','RealSavvy','Lofty','Luxury Presence','Real Estate Webmasters','First Page Sage'],
'p02':[],
'p03':['FlyDragon','InboundREM','CiteVantage','Luxury Presence','First Page Sage'],
'p04':[],
'p05':['FlyDragon','BulletProof Real Estate Agent'],
'p06':['FlyDragon','Tobe Agency','The Answer Engine','RealSavvy','Luxury Presence','InboundREM','Frizerly'],
'p07':['BrightLocal','Local Falcon','Frizerly','Reallyo','Birdeye','Otterly.AI','Promptwatch','Semrush'],
'p08':['KKV Labs','FlyDragon'],
'p09':[],
'p10':['Reallyo','Ahrefs','BeDiscoverable'],
'p11':[],
'p12':['Follow Up Boss','Wise Agent','NurtureFlow','Sharrk','Sierra Interactive','Lofty'],
'p13':['UpLead','Lusha','Lead411','Cognism','ZoomInfo','Clay','Findymail','Emarketnow'],
'p14':['Hunter.io','Apollo.io'],
'p15':['Apollo.io','Lusha','Clay','Crunchbase'],
'p16':['Upwork','Fiverr','Emarketnow','LeadsCampaign','Sales.co','MillionVerifier','ZeroBounce'],
'p17':['UpLead','Wiza','Hunter.io','Snov.io','Dropcontact','Clay','Lusha','Cognism','ZoomInfo'],
'p18':['Apollo.io','Lusha','UpLead','Hunter.io','Lead411'],
'p19':['UpLead','Apollo.io'],
'p20':[],
'p21':[],
'p22':[],
'p23':['Apollo.io','ZoomInfo','Cognism','ZeroBounce','NeverBounce','Hunter.io'],
'p24':['Apollo.io','Hunter.io','BuildZoom','Shovels','ConstructConnect']}
}
count=0
for row in data['answers']:
    eng,pid=row['engine'],row['id']
    if eng in M and pid in M[eng]:
        row['recommended']=M[eng][pid]
        count+=1
json.dump(data,open(R,'w'),indent=2)
print('filled',count)
