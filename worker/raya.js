// One-time campaign setup. All subsequent edits and removals belong to Studio.
export const picks = [
 ['Men','ELRAH Daytona Baju Melayu · Pastel Yellow','A slim-fit Baju Melayu in pastel yellow. Pair it with a light samping for morning visits.',163.40,'sg-11134201-81ztl-mizfmg55ih38a7','gSjCJCuJF','854439329.19445895376'],
 ['Men','Dapper Classic Samping · Light Green','A light green wrap for a tonal Baju Melayu outfit.',72.10,'sg-11134201-7rcdk-lsmkn0bm4qlr97','1BOznEB0IM','320094555.24567622659'],
 ['Men','Dapper Classic Samping · White','A white samping to contrast with darker festive colours.',49.10,'sg-11134201-7rd73-m70hy0jrheajfd','115ZavBddL','320094555.27678586974'],
 ['Women','Amra Modern Baju Kurung · Cream','A modern cream kurung for open houses and family portraits.',149,'7eec0981d66a9f57f5d581300d7d6f07','BWSbOEoKC','63910765.9334468774'],
 ['Women','Floral Cotton Bawal · Size 45','A floral square tudung to complement a plain baju kurung.',14,'my-11134207-820ld-mown54i23uo00f','1D2P5FRfB','1244424380.40409723801'],
 ['Kids','Gio Fabrics Aileen · Dusty Rose','A children’s Baju Kurung Kedah in dusty rose. Check the size chart before ordering.',58.90,'my-11134207-820l8-mpovfard09a9fd','Lpsni3fO7','1527831837.57553483257'],
 ['Kids','Gio Fabrics Ayda · Maroon','A maroon Baju Kurung Kedah for children to wear on family visits.',46.90,'my-11134207-820li-mq1je98i7pqka3','qm9Od1lNE','1527831837.53203312681'],
 ['Kids','Sky Blue Baju Melayu · Kids','Matching sky blue outfits for the family. Choose the children’s size in the listing.',75,'bbcf7601c731105742a6995f662bc556','gSjCK2OiD','63910765.14637171988'],
 ['House','Glass Kuih Jars & Serving Tray','Serve a selection of kuih raya on a matching tray. Check the jar capacity and set options.',116.58,'sg-11134201-8259w-mx2b81fkoxlkdc','1BOznF0UhK','608836036.51055515761'],
 ['House','Morocco Embossed Glass Jar','A wood-lidded glass jar for displaying festive biscuits on the coffee table.',10.99,'sg-11134201-8258c-mx24rq11hee088','115Zaw182J','608836036.52806787720']
]
export async function launch(db){
 const done="SELECT 1 FROM site_settings WHERE setting_key='raya2027_installed'"
 if(await db.prepare(done).first())return
 const cfg={seasonalEnabled:true,seasonalTitle:'Raya 2027',seasonalCampaign:'Raya 2027',seasonalTitleMs:'Raya 2027',seasonalCampaignMs:'Raya 2027',seasonalStart:'',seasonalEnd:''}
 await db.batch([
 ...picks.map(([category,title,description,price,img,link,id])=>db.prepare(
   "INSERT OR IGNORE INTO seasonal_items(id,title,title_ms,category,description,description_ms,image_url,price,affiliate_url,is_active,updated_at) SELECT ?,?,'',?,?,'',?,?,?,1,CURRENT_TIMESTAMP WHERE NOT EXISTS ("+done+")"
 ).bind('raya27-'+id.replace('.','-'),title,category,description,'https://down-my.img.susercontent.com/file/'+img,price,'https://s.shopee.com.my/'+link)),
 db.prepare("INSERT INTO site_settings(setting_key,setting_value,updated_at) SELECT 'features',?,CURRENT_TIMESTAMP WHERE NOT EXISTS ("+done+") ON CONFLICT(setting_key) DO UPDATE SET setting_value=json_patch(site_settings.setting_value,excluded.setting_value),updated_at=CURRENT_TIMESTAMP").bind(JSON.stringify(cfg)),
 db.prepare("INSERT OR IGNORE INTO site_settings(setting_key,setting_value,updated_at) VALUES('raya2027_installed','true',CURRENT_TIMESTAMP)")
 ])
}
