// Places to search for on the globe: big cities, capitals and a few dream spots.
// One per line: name|country code|latitude|longitude|how big (0 = the biggest; they show first as you zoom in). Built from public GeoNames data.

export const CITIES = `Shanghai|CN|31.22|121.46|0
Istanbul|TR|41.01|28.95|0
Buenos Aires|AR|-34.61|-58.38|0
Mumbai|IN|19.07|72.88|0
Mexico City|MX|19.43|-99.13|0
Beijing|CN|39.91|116.40|0
Karachi|PK|24.86|67.01|0
Tianjin|CN|39.14|117.18|0
Guangzhou|CN|23.12|113.25|0
Delhi|IN|28.65|77.23|0
Moscow|RU|55.75|37.62|0
Shenzhen|CN|22.55|114.07|0
Dhaka|BD|23.71|90.41|0
Seoul|KR|37.57|126.98|0
São Paulo|BR|-23.55|-46.64|0
Wuhan|CN|30.58|114.27|0
Lagos|NG|6.45|3.39|0
Jakarta|ID|-6.21|106.85|0
Tokyo|JP|35.69|139.69|0
New York City|US|40.71|-74.01|0
Dongguan|CN|23.02|113.75|0
Taipei|TW|25.05|121.53|0
Kinshasa|CD|-4.33|15.31|0
Lima|PE|-12.04|-77.03|0
Cairo|EG|30.06|31.25|0
Bogotá|CO|4.61|-74.08|0
London|GB|51.51|-0.13|0
Chongqing|CN|29.56|106.55|0
Chengdu|CN|30.67|104.07|0
Baghdad|IQ|33.34|44.40|0
Nanjing|CN|32.06|118.78|0
Tehran|IR|35.69|51.42|0
Nanchong|CN|30.80|106.08|0
Hong Kong|HK|22.28|114.17|0
Xi’an|CN|34.26|108.93|0
Lahore|PK|31.56|74.35|0
Shenyang|CN|41.79|123.43|0
Hangzhou|CN|30.29|120.16|0
Rio de Janeiro|BR|-22.91|-43.18|0
Harbin|CN|45.75|126.65|0
Tai’an|CN|36.19|117.12|0
Suzhou|CN|31.30|120.60|0
Shantou|CN|23.37|116.71|0
Bangkok|TH|13.75|100.50|0
Bengaluru|IN|12.97|77.59|0
Saint Petersburg|RU|59.94|30.31|0
Santiago|CL|-33.46|-70.65|0
Kolkata|IN|22.56|88.36|1
Sydney|AU|-33.87|151.21|1
Yangon|MM|16.81|96.16|1
Jinan|CN|36.67|117.00|1
Chennai|IN|13.09|80.28|1
Zhengzhou|CN|34.76|113.65|1
Melbourne|AU|-37.81|144.96|1
Riyadh|SA|24.69|46.72|0
Changchun|CN|43.88|125.32|1
Dalian|CN|38.91|121.60|1
Los Angeles|US|34.05|-118.24|1
Chittagong|BD|22.34|91.83|1
Kunming|CN|25.04|102.72|1
Alexandria|EG|31.20|29.92|1
Ahmedabad|IN|23.03|72.59|1
Qingdao|CN|36.06|120.38|1
Busan|KR|35.10|129.03|1
Abidjan|CI|5.35|-4.00|1
Kano|NG|12.00|8.52|1
Foshan|CN|23.03|113.13|1
Hyderabad|IN|17.38|78.46|1
Puyang|CN|29.46|119.89|1
Yokohama|JP|35.43|139.65|1
Ibadan|NG|7.38|3.91|1
Singapore|SG|1.29|103.85|0
Wuxi|CN|31.57|120.29|1
Xiamen|CN|24.48|118.08|1
Ankara|TR|39.92|32.85|0
Tianshui|CN|34.58|105.74|1
Ningbo|CN|29.88|121.55|1
Ho Chi Minh City|VN|10.82|106.63|1
Shiyan|CN|32.65|110.78|1
Cape Town|ZA|-33.93|18.42|1
Taiyuan|CN|37.87|112.56|1
Berlin|DE|52.52|13.41|0
Tangshan|CN|39.63|118.18|1
Hefei|CN|31.86|117.28|1
Madrid|ES|40.42|-3.70|0
Pyongyang|KP|39.03|125.75|0
Casablanca|MA|33.59|-7.61|1
Zibo|CN|36.79|118.06|1
Zhongshan|CN|21.32|110.57|1
Durban|ZA|-29.86|31.03|1
Changsha|CN|28.20|112.97|1
Kabul|AF|34.53|69.17|0
Ürümqi|CN|43.80|87.60|1
Caracas|VE|10.49|-66.88|0
Dubai|AE|25.08|55.31|1
Pune|IN|18.52|73.86|1
Sūrat|IN|21.20|72.83|1
Jeddah|SA|21.49|39.19|1
Shijiazhuang|CN|38.04|114.48|1
Kanpur|IN|26.47|80.35|1
Kyiv|UA|50.45|30.52|0
Luanda|AO|-8.84|13.23|0
Quezon City|PH|14.65|121.05|1
Addis Ababa|ET|9.02|38.75|0
Nairobi|KE|-1.28|36.82|0
Chicago|US|41.85|-87.65|1
Salvador|BR|-12.97|-38.51|1
Jaipur|IN|26.92|75.79|1
Dar es Salaam|TZ|-6.82|39.27|1
Lanzhou|CN|36.06|103.84|1
Incheon|KR|37.46|126.71|1
Yunfu|CN|22.93|112.04|1
Toronto|CA|43.70|-79.42|1
Navi Mumbai|IN|19.04|73.02|1
Basrah|IQ|30.51|47.78|1
Osaka|JP|34.69|135.50|1
Mogadishu|SO|2.04|45.34|0
Daegu|KR|35.87|128.59|1
Faisalabad|PK|31.42|73.09|1
İzmir|TR|38.41|27.14|1
Dakar|SN|14.69|-17.44|0
Lucknow|IN|26.84|80.92|1
Giza|EG|30.01|31.21|1
Fortaleza|BR|-3.72|-38.54|1
Cali|CO|3.44|-76.52|1
Surabaya|ID|-7.25|112.75|1
Belo Horizonte|BR|-19.92|-43.94|1
Nanchang|CN|28.68|115.85|1
Rome|IT|41.89|12.51|0
Mashhad|IR|36.32|59.57|1
Brooklyn|US|40.65|-73.95|1
Houston|US|29.76|-95.36|1
Queens|US|40.68|-73.84|1
Nagpur|IN|21.15|79.08|1
Maracaibo|VE|10.67|-71.61|1
Brasília|BR|-15.78|-47.93|0
Santo Domingo|DO|18.47|-69.89|0
Nagoya|JP|35.18|136.91|1
Brisbane|AU|-27.47|153.03|1
Havana|CU|23.13|-82.38|0
Paris|FR|48.85|2.35|0
Al Mawşil al Jadīdah|IQ|36.33|43.11|1
Johannesburg|ZA|-26.20|28.04|1
Kowloon|HK|22.32|114.18|1
Al Başrah al Qadīmah|IQ|30.50|47.82|1
Almaty|KZ|43.26|76.93|1
Dadonghai|CN|18.22|109.51|1
Medellín|CO|6.25|-75.56|1
Tashkent|UZ|41.26|69.22|0
Algiers|DZ|36.73|3.09|0
Khartoum|SD|15.55|32.53|0
Accra|GH|5.56|-0.20|0
Guayaquil|EC|-2.20|-79.89|1
Ordos|CN|39.61|109.78|1
Sanaa|YE|15.35|44.21|0
Beirut|LB|33.89|35.50|0
Perth|AU|-31.95|115.86|1
Sapporo|JP|43.07|141.35|1
Jilin|CN|43.85|126.56|1
Bucharest|RO|44.43|26.11|0
Camayenne|GN|9.54|-13.69|1
Indore|IN|22.72|75.83|1
Iztapalapa|MX|19.36|-99.06|1
Conakry|GN|9.54|-13.68|0
Bayan Nur|CN|40.74|107.39|1
Maracay|VE|10.24|-67.59|1
Medan|ID|3.58|98.67|1
Rawalpindi|PK|33.60|73.05|1
Minsk|BY|53.90|27.57|0
Budapest|HU|47.50|19.04|0
Mosul|IQ|36.34|43.12|1
Hamburg|DE|53.55|9.99|1
Curitiba|BR|-25.43|-49.27|1
Warsaw|PL|52.23|21.01|0
Bandung|ID|-6.92|107.61|1
Soweto|ZA|-26.27|27.86|1
Vienna|AT|48.21|16.37|0
Rabat|MA|34.01|-6.83|0
Ecatepec de Morelos|MX|19.60|-99.06|1
Barcelona|ES|41.39|2.16|1
Pretoria|ZA|-25.74|28.19|0
Aleppo|SY|36.20|37.16|1
Montréal|CA|45.51|-73.59|1
Kunshan|CN|31.38|120.95|1
Manila|PH|14.60|120.98|0
Patna|IN|25.59|85.14|1
Bhopal|IN|23.25|77.40|1
Manaus|BR|-3.10|-60.02|1
Xinyang|CN|32.12|114.07|1
Kaduna|NG|10.53|7.44|1
Phnom Penh|KH|11.56|104.92|0
Damascus|SY|33.51|36.29|0
Philadelphia|US|39.95|-75.16|1
Phoenix|US|33.45|-112.07|1
Isfahan|IR|32.65|51.67|1
Ludhiāna|IN|30.91|75.85|1
Harare|ZW|-17.83|31.05|0
Kobe|JP|34.69|135.18|1
Bekasi|ID|-6.23|106.99|1
Kaohsiung|TW|22.62|120.31|1
Stockholm|SE|59.33|18.07|0
Caloocan City|PH|14.65|120.97|1
Guadalajara|MX|20.67|-103.39|1
Manhattan|US|40.78|-73.97|1
Asunción|PY|-25.29|-57.65|0
Recife|BR|-8.05|-34.88|1
Daejeon|KR|36.35|127.38|1
San Antonio|US|29.42|-98.49|1
Kumasi|GH|6.69|-1.62|1
Kota Bharu|MY|6.12|102.24|1
Kyoto|JP|35.02|135.75|1
Kuala Lumpur|MY|3.14|101.69|0
Karaj|IR|35.83|50.99|1
Kathmandu|NP|27.70|85.32|0
Palembang|ID|-2.92|104.75|1
Multan|PK|30.20|71.48|1
Tirunelveli|IN|8.73|77.68|1
Puebla|MX|19.04|-98.20|1
Hanoi|VN|21.02|105.84|0
Kharkiv|UA|49.98|36.25|1
Agra|IN|27.18|78.02|1
Córdoba|AR|-31.41|-64.18|1
Tabriz|IR|38.08|46.29|1
Novosibirsk|RU|55.04|82.93|1
Gwangju|KR|35.15|126.92|1
Bursa|TR|40.20|29.06|1
Vadodara|IN|22.30|73.21|1
Belém|BR|-1.46|-48.50|1
Fushun|CN|41.89|123.94|1
Quito|EC|-0.23|-78.52|0
San Diego|US|32.72|-117.16|1
Fukuoka|JP|33.60|130.42|1
Antananarivo|MG|-18.91|47.54|0
Luoyang|CN|34.68|112.45|1
Hyderabad|PK|25.39|68.37|1
The Bronx|US|40.85|-73.87|1
Valencia|VE|10.16|-68.01|1
Gujranwala|PK|32.16|74.19|1
Barranquilla|CO|10.97|-74.78|1
Guankou|CN|28.16|113.63|1
Lubumbashi|CD|-11.66|27.48|1
Porto Alegre|BR|-30.03|-51.23|1
Tangerang|ID|-6.18|106.63|1
Najafgarh|IN|28.61|76.98|1
Santa Cruz de la Sierra|BO|-17.79|-63.18|1
Handan|CN|36.60|114.47|1
Kampala|UG|0.32|32.58|0
Yekaterinburg|RU|56.85|60.61|1
Khulna|BD|22.81|89.56|1
Douala|CM|4.05|9.70|1
Gorakhpur|IN|29.45|75.67|1
Sharjah|AE|25.34|55.41|1
Mecca|SA|21.43|39.83|1
Makassar|ID|-5.15|119.43|1
Juárez|MX|31.72|-106.46|1
Kawasaki|JP|35.52|139.72|1
South Tangerang|ID|-6.29|106.72|1
Baotou|CN|40.58|110.02|1
Tijuana|MX|32.50|-117.00|1
Dallas|US|32.78|-96.81|1
Medina|SA|24.47|39.61|1
Yaoundé|CM|3.87|11.52|0
Bamako|ML|12.65|-8.00|0
Nashik|IN|20.00|73.79|1
Semarang|ID|-6.99|110.42|1
Brazzaville|CG|-4.27|15.28|0
Pimpri|IN|18.62|73.81|1
Nizhniy Novgorod|RU|56.33|44.00|1
Amman|JO|31.96|35.95|0
Budta|PH|7.20|124.44|1
Belgrade|RS|44.80|20.47|0
Montevideo|UY|-34.90|-56.19|0
Lusaka|ZM|-15.41|28.29|0
Xuchang|CN|34.03|113.86|1
Kalyān|IN|19.24|73.14|1
Thāne|IN|19.20|72.96|1
Munich|DE|48.14|11.58|1
Ra’s Bayrūt|LB|33.90|35.48|1
Shiraz|IR|29.61|52.53|1
Adana|TR|36.99|35.33|1
Suwon|KR|37.29|127.01|1
León de los Aldama|MX|21.13|-101.67|1
Milan|IT|45.46|9.19|1
Port-au-Prince|HT|18.54|-72.34|0
Adelaide|AU|-34.93|138.60|1
Meerut|IN|28.98|77.71|1
Nowrangapur|IN|19.23|82.55|1
Faridabad|IN|28.41|77.31|1
Peshawar|PK|34.01|71.58|1
Davao|PH|7.07|125.61|1
Mandalay|MM|21.97|96.08|1
Yueyang|CN|29.37|113.09|1
Santiago de los Caballeros|DO|19.45|-70.70|1
Omdurman|SD|15.64|32.48|1
Anshan|CN|41.12|122.99|1
Tongshan|CN|34.18|117.16|1
Ghāziābād|IN|28.67|77.44|1
Depok|ID|-6.40|106.82|1
Saitama|JP|35.91|139.66|1
Dombivli|IN|19.22|73.08|1
Maputo|MZ|-25.97|32.58|0
Gustavo Adolfo Madero|MX|19.49|-99.11|1
Fuzhou|CN|26.06|119.31|1
Rājkot|IN|22.29|70.79|1
Rosario|AR|-32.95|-60.64|1
Guiyang|CN|26.58|106.72|1
Goiânia|BR|-16.68|-49.25|1
Guarulhos|BR|-23.46|-46.53|1
Prague|CZ|50.09|14.42|0
Varanasi|IN|25.32|83.01|1
Batam|ID|1.15|104.02|1
Copenhagen|DK|55.68|12.57|0
Sofia|BG|42.70|23.32|0
Tripoli|LY|32.89|13.19|0
Port Harcourt|NG|4.78|7.01|1
Hiroshima|JP|34.40|132.45|1
Zapopan|MX|20.72|-103.38|1
Lijiang|CN|26.87|100.22|1
Monterrey|MX|25.68|-100.32|1
Samara|RU|53.20|50.15|1
Omsk|RU|54.99|73.37|1
Benin City|NG|6.34|5.63|1
Malingao|PH|7.16|124.47|1
Baku|AZ|40.38|49.89|0
Maiduguri|NG|11.85|13.16|1
Kazan|RU|55.79|49.12|1
Ciudad Nezahualcoyotl|MX|19.40|-99.01|1
Yerevan|AM|40.18|44.51|0
Amritsar|IN|31.62|74.88|1
Ouagadougou|BF|12.37|-1.53|0
Yono|JP|35.88|139.63|1
Rostov-na-Donu|RU|47.23|39.72|1
Allahābād|IN|25.44|81.84|1
Goyang-si|KR|37.66|126.83|1
Gaziantep|TR|37.06|37.38|1
Visakhapatnam|IN|17.68|83.20|1
Sendai|JP|38.27|140.87|1
Chelyabinsk|RU|55.15|61.43|1
Datong|CN|40.09|113.29|1
Tbilisi|GE|41.69|44.83|0
Changshu City|CN|31.65|120.74|1
Taichung|TW|24.15|120.68|1
Teni|IN|10.01|77.48|1
Xianyang|CN|34.34|108.70|1
Ufa|RU|54.74|55.97|1
Dnipro|UA|48.46|35.04|1
Seongnam-si|KR|37.44|127.14|1
Campinas|BR|-22.91|-47.06|1
Jabalpur|IN|23.17|79.95|1
Hāora|IN|22.58|88.32|1
Huainan|CN|32.63|117.00|1
San Jose|US|37.34|-121.89|1
Donetsk|UA|48.02|37.80|1
Dublin|IE|53.33|-6.25|0
Calgary|CA|51.05|-114.09|1
Brussels|BE|50.85|4.35|0
Aurangabad|IN|19.88|75.34|1
Volgograd|RU|48.72|44.50|1
Nova Iguaçu|BR|-22.76|-43.45|1
Jieyang|CN|23.54|116.37|1
Odessa|UA|46.48|30.73|1
Zhu Cheng City|CN|36.00|119.40|1
Shivaji Nagar|IN|18.53|73.85|1
Kitakyushu|JP|33.85|130.85|2
Solāpur|IN|17.67|75.91|2
Baoding|CN|38.85|115.49|2
Guatemala City|GT|14.64|-90.51|1
Benxi|CN|41.29|123.77|2
Birmingham|GB|52.48|-1.90|2
Perm|RU|58.01|56.25|2
Srinagar|IN|34.09|74.81|2
Zaria|NG|11.11|7.72|2
Managua|NI|12.13|-86.25|1
Port Elizabeth|ZA|-33.96|25.61|2
Fès|MA|34.03|-5.00|2
Köln|DE|50.93|6.95|2
Ulsan|KR|35.54|129.32|2
Chandigarh|IN|30.74|76.79|2
Coimbatore|IN|11.01|76.97|2
Naples|IT|40.85|14.27|2
Maceió|BR|-9.67|-35.74|2
Cartagena|CO|10.40|-75.51|2
Changzhou|CN|31.77|119.95|2
Sulţānah|SA|24.49|39.59|2
Monrovia|LR|6.30|-10.80|1
Kingston|JM|18.00|-76.79|1
Erbil|IQ|36.18|44.01|2
Austin|US|30.27|-97.74|2
Krasnoyarsk|RU|56.02|92.87|2
Nay Pyi Taw|MM|19.75|96.13|1
Jodhpur|IN|26.27|73.01|2
Chiba|JP|35.60|140.12|2
São Luís|BR|-2.53|-44.30|2
Madurai|IN|9.92|78.12|2
Sale|MA|34.05|-6.80|2
Huaibei|CN|33.97|116.79|2
Cochabamba|BO|-17.39|-66.16|2
Abobo|CI|5.42|-4.02|2
Kaifeng|CN|34.80|114.31|2
Abū Ghurayb|IQ|33.31|44.18|2
Qom|IR|34.64|50.88|2
Bishkek|KG|42.87|74.59|1
Guwahati|IN|26.18|91.75|2
Aba|NG|5.11|7.37|2
Pingdingshan|CN|33.74|113.30|2
Gwalior|IN|26.23|78.17|2
Qiqihar|CN|47.34|123.96|2
Klang|MY|3.04|101.44|2
Mendoza|AR|-32.89|-68.83|2
Konya|TR|37.87|32.48|2
Mbuji-Mayi|CD|-6.14|23.59|2
Vijayawada|IN|16.51|80.65|2
Pikine|SN|14.76|-17.39|2
Turin|IT|45.07|7.69|2
Mysore|IN|12.30|76.64|2
Jacksonville|US|30.33|-81.66|2
Wenzhou|CN|28.00|120.67|2
San Francisco|US|37.77|-122.42|2
Liverpool|GB|53.41|-2.98|2
Saratov|RU|51.54|46.01|2
Rohini|IN|28.74|77.07|2
Tegucigalpa|HN|14.08|-87.21|1
Bucheon-si|KR|37.50|126.78|2
Columbus|US|39.96|-83.00|2
Voronezh|RU|51.67|39.18|2
Ranchi|IN|23.34|85.31|2
Ulan Bator|MN|47.91|106.88|1
Takeo|KH|10.99|104.78|2
Ahvaz|IR|31.32|48.68|2
Arequipa|PE|-16.40|-71.53|2
Padang|ID|-0.95|100.35|2
Hubli|IN|15.35|75.13|2
Zhabei|CN|31.26|121.46|2
Marrakesh|MA|31.63|-8.00|2
Denpasar|ID|-8.65|115.22|2
Kampung Baru Subang|MY|3.15|101.53|2
Fort Worth|US|32.73|-97.32|2
Indianapolis|US|39.77|-86.16|2
Charlotte|US|35.23|-80.84|2
Duque de Caxias|BR|-22.79|-43.31|2
Jos|NG|9.93|8.89|2
Valencia|ES|39.47|-0.38|2
Ilorin|NG|8.50|4.54|2
Callao|PE|-12.06|-77.12|2
La Paz|BO|-16.50|-68.15|2
Ottawa|CA|45.41|-75.70|1
Barquisimeto|VE|10.06|-69.36|2
Chihuahua|MX|28.64|-106.09|2
Nanning|CN|22.82|108.32|2
Freetown|SL|8.49|-13.24|1
Johor Bahru|MY|1.47|103.76|2
Jerusalem|IL|31.77|35.22|2
Bandar Lampung|ID|-5.43|105.26|2
Bogor|ID|-6.59|106.79|2
Narela|IN|28.85|77.09|2
Mombasa|KE|-4.05|39.66|2
Cebu City|PH|10.32|123.89|2
Muscat|OM|23.58|58.41|1
Zaporizhia|UA|47.82|35.19|2
Marseille|FR|43.30|5.38|2
Zarqa|JO|32.07|36.09|2
Naucalpan de Juárez|MX|19.48|-99.24|2
Çankaya|TR|39.92|32.86|2
Rahim Yar Khan|PK|28.42|70.30|2
Pasragad Branch|IR|34.78|48.47|2
Boumerdas|DZ|36.77|3.48|2
Jalandhar|IN|31.33|75.58|2
Thiruvananthapuram|IN|8.49|76.95|2
Sakai|JP|34.58|135.47|2
Anyang|CN|36.10|114.38|2
San Miguel de Tucumán|AR|-26.82|-65.22|2
Cotonou|BJ|6.37|2.42|2
Salem|IN|11.65|78.16|2
Mérida|MX|20.98|-89.62|2
Tiruchirappalli|IN|10.82|78.70|2
Homs|SY|34.73|36.72|2
Hohhot|CN|40.81|111.65|2
Niamey|NE|13.51|2.11|1
Tainan|TW|22.99|120.21|2
Shangyu|CN|30.02|120.87|2
Łódź|PL|51.77|19.47|2
Dammam|SA|26.43|50.10|2
Xining|CN|36.63|101.76|2
Kahrīz|IR|34.38|47.06|2
Kota|IN|25.18|75.84|2
Natal|BR|-5.79|-35.21|2
Bhubaneshwar|IN|20.27|85.83|2
Qinhuangdao|CN|39.93|119.59|2
Hengyang|CN|26.89|112.62|2
Antalya|TR|36.91|30.70|2
Kraków|PL|50.06|19.94|2
Alīgarh|IN|27.88|78.07|2
Da Nang|VN|16.07|108.22|2
Pietermaritzburg|ZA|-29.62|30.39|2
Lomé|TG|6.13|1.22|1
Trujillo|PE|-8.12|-79.03|2
Malang|ID|-7.98|112.63|2
Ciudad Guayana|VE|8.35|-62.64|2
Bareilly|IN|28.37|79.43|2
Kigali|RW|-1.95|30.06|1
Teresina|BR|-5.09|-42.80|2
Xinxiang|CN|35.19|113.80|2
São Bernardo do Campo|BR|-23.69|-46.56|2
Hegang|CN|47.35|130.30|2
Riga|LV|56.95|24.11|1
Amsterdam|NL|52.37|4.89|1
Oyo|NG|7.85|3.93|2
Quetta|PK|30.18|67.00|2
Nottingham|GB|52.95|-1.15|2
Campo Grande|BR|-20.44|-54.65|2
Ashgabat|TM|37.95|58.38|1
Álvaro Obregón|MX|19.36|-99.20|2
Muzaffarābād|PK|34.37|73.47|2
Bağcılar|TR|41.04|28.86|2
As Sulaymānīyah|IQ|35.56|45.43|2
San Luis Potosí|MX|22.15|-100.98|2
Aguascalientes|MX|21.88|-102.28|2
Cúcuta|CO|7.89|-72.51|2
Morādābād|IN|28.84|78.78|2
N'Djamena|TD|12.11|15.04|1
Langfang|CN|39.51|116.69|2
Zhumadian|CN|32.98|114.03|2
Yantai|CN|37.48|121.44|2
Lviv|UA|49.84|24.02|2
Hermosillo|MX|29.10|-110.98|2
Edmonton|CA|53.55|-113.47|2
Jeonju|KR|35.82|127.15|2
Saltillo|MX|25.42|-101.01|2
Zhuzhou|CN|27.83|113.15|2
Subang Jaya|MY|3.04|101.58|2
Bhiwandi|IN|19.30|73.06|2
Pekanbaru|ID|0.52|101.44|2
Sevilla|ES|37.38|-5.97|2
Tol’yatti|RU|53.53|49.35|2
Jaboatão|BR|-8.18|-35.00|2
Shizuoka|JP|34.98|138.38|2
Santo Domingo Oeste|DO|18.50|-70.00|2
Rājshāhi|BD|24.37|88.60|2
Santo Domingo Este|DO|18.49|-69.86|2
City of Balikpapan|ID|-1.24|116.89|2
Battagram|PK|34.68|73.02|2
Changzhi|CN|35.21|111.74|2
Bulawayo|ZW|-20.15|28.58|2
Zagreb|HR|45.81|15.98|1
Agadir|MA|30.42|-9.60|2
Sarajevo|BA|43.85|18.36|1
La Plata|AR|-34.92|-57.95|2
Tunis|TN|36.82|10.17|1
Zhangjiakou|CN|40.81|114.88|2
Zigong|CN|29.34|104.78|2
Mexicali|MX|32.63|-115.45|2
Fuxin|CN|42.02|121.66|2
Enugu|NG|6.44|7.50|2
Tangier|MA|35.77|-5.80|2
Huangshi|CN|30.25|115.05|2
Liaoyang|CN|41.27|123.17|2
Sheffield|GB|53.38|-1.47|2
Seattle|US|47.61|-122.33|2
Denver|US|39.74|-104.98|2
El Paso|US|31.76|-106.49|2
Kumamoto|JP|32.81|130.69|2
Raipur|IN|21.23|81.63|2
General Santos|PH|6.11|125.17|2
Dushanbe|TJ|38.54|68.78|1
Osasco|BR|-23.53|-46.79|2
Detroit|US|42.33|-83.05|2
Culiacán|MX|24.79|-107.39|2
Matola|MZ|-25.96|32.46|2
Zaragoza|ES|41.66|-0.88|2
Gorakhpur|IN|26.77|83.37|2
Xiangtan|CN|27.85|112.90|2
Guadalupe|MX|25.68|-100.26|2
Acapulco de Juárez|MX|16.85|-99.91|2
Ipoh|MY|4.58|101.08|2
Mississauga|CA|43.58|-79.66|2
Boston|US|42.36|-71.06|2
Puyang Chengguanzhen|CN|35.71|115.01|2
Nantong|CN|32.03|120.87|2
Mudanjiang|CN|44.58|129.60|2
Athens|GR|37.98|23.73|1
Santo André|BR|-23.66|-46.54|2
Nouakchott|MR|18.09|-15.98|1
Pointe-Noire|CG|-4.78|11.86|2
Memphis|US|35.15|-90.05|2
Tlalnepantla|MX|19.54|-99.20|2
Kryvyi Rih|UA|47.91|33.38|2
João Pessoa|BR|-7.12|-34.86|2
Ansan-si|KR|37.32|126.82|2
Benghazi|LY|32.11|20.07|2
Frankfurt am Main|DE|50.12|8.68|2
Krasnodar|RU|45.04|38.98|2
Guilin|CN|25.28|110.29|2
Palermo|IT|38.13|13.34|2
Colombo|LK|6.94|79.85|1
Lilongwe|MW|-13.97|33.79|1
Oran|DZ|35.70|-0.64|2
Diyarbakır|TR|37.91|40.22|2
Taguig|PH|14.52|121.08|2
New South Memphis|US|35.09|-90.06|2
Ulyanovsk|RU|54.33|48.39|2
Kotli|PK|33.52|73.90|2
Okayama|JP|34.65|133.93|2
Zhanjiang|CN|21.28|110.34|2
Al Aḩmadī|KW|29.08|48.08|2
Yogyakarta|ID|-7.80|110.36|2
North York|CA|43.77|-79.42|2
Chisinau|MD|47.01|28.86|1
Wrocław|PL|51.10|17.03|2
Cheongju-si|KR|36.64|127.49|2
Anyang-si|KR|37.39|126.93|2
Tébessa|DZ|35.40|8.12|2
Zhenjiang|CN|32.21|119.46|2
Portland|US|45.52|-122.68|2
Winnipeg|CA|49.88|-97.15|2
Dandong|CN|40.13|124.39|2
Oklahoma City|US|35.47|-97.52|2
Izhevsk|RU|56.85|53.20|2
Jaboatão dos Guararapes|BR|-8.11|-35.01|2
Shaoguan|CN|24.80|113.58|2
Yancheng|CN|33.36|120.16|2
Cancún|MX|21.17|-86.85|2
Contagem|BR|-19.93|-44.05|2
Santiago de Querétaro|MX|20.59|-100.39|2
Bhilai|IN|21.21|81.43|2
Panshan|CN|41.19|122.05|2
Djibouti|DJ|11.59|43.15|1
Las Vegas|US|36.17|-115.14|2
Baltimore|US|39.29|-76.61|2
Kermanshah|IR|34.31|47.06|2
Coyoacán|MX|19.35|-99.16|2
Ribeirão Preto|BR|-21.18|-47.81|2
Al Ḩudaydah|YE|14.80|42.95|2
Pasig City|PH|14.59|121.06|2
Bristol|GB|51.46|-2.60|2
Jamshedpur|IN|22.80|86.19|2
Haikou|CN|20.05|110.34|2
Ta‘izz|YE|13.58|44.02|2
São José dos Campos|BR|-23.18|-45.89|2
Santa María Chimalhuacán|MX|19.42|-98.95|2
Taizhou|CN|32.49|119.91|2
Xingtai|CN|37.06|114.49|2
Borivli|IN|19.23|72.86|2
Torreón|MX|25.54|-103.42|2
Yaroslavl|RU|57.63|39.87|2
Benoni|ZA|-26.19|28.32|2
Hamamatsu|JP|34.70|137.73|2
Cochin|IN|9.94|76.26|2
Jinzhou|CN|41.11|121.14|2
Amrāvati|IN|20.93|77.75|2
Abu Dhabi|AE|24.45|54.40|1
Haiphong|VN|20.86|106.68|2
Washington, D.C.|US|38.90|-77.04|1
Islamabad|PK|33.72|73.04|1
Kirkuk|IQ|35.47|44.39|2
Sāngli|IN|16.85|74.56|2
Milwaukee|US|43.04|-87.91|2
Vancouver|CA|49.25|-123.12|2
Scarborough|CA|43.77|-79.26|2
Shuangyashan|CN|46.64|131.15|2
Situbondo|ID|-7.71|114.01|2
Barnaul|RU|53.36|83.76|2
Rotterdam|NL|51.92|4.48|2
Morelia|MX|19.70|-101.18|2
Luancheng|CN|37.88|114.65|2
Rasht|IR|37.28|49.59|2
Abeokuta|NG|7.16|3.35|2
Essen|DE|51.46|7.01|2
Kayseri|TR|38.73|35.49|2
Glasgow|GB|55.87|-4.26|2
Gold Coast|AU|-28.00|153.43|2
Yingkou|CN|40.66|122.23|2
Abuja|NG|9.06|7.50|1
Las Piñas|PH|14.45|120.98|2
Zhangzhou|CN|24.51|117.66|2
Stuttgart|DE|48.78|9.18|2
Reynosa|MX|26.08|-98.29|2
Dortmund|DE|51.51|7.47|2
Vladivostok|RU|43.11|131.87|2
Irkutsk|RU|52.30|104.30|2
Blantyre|MW|-15.78|35.01|2
New Kingston|JM|18.01|-76.78|2
Üsküdar|TR|41.02|29.01|2
Genoa|IT|44.40|8.94|2
Cuttack|IN|20.46|85.88|2
Oslo|NO|59.91|10.75|1
Hachiōji|JP|35.66|139.32|2
Khabarovsk|RU|48.48|135.08|2
Khabarovsk Vtoroy|RU|48.44|135.13|2
Libreville|GA|0.39|9.45|1
Kerman|IR|30.28|57.08|2
Chiclayo|PE|-6.77|-79.84|2
Orūmīyeh|IR|37.55|45.08|2
Bahçelievler|TR|41.00|28.86|2
Bengbu|CN|32.94|117.36|2
Bīkaner|IN|28.02|73.31|2
Tlaquepaque|MX|20.64|-103.29|2
Tlalpan|MX|19.30|-99.16|2
Umraniye|TR|41.02|29.12|2
Düsseldorf|DE|51.22|6.78|2
Banjarmasin|ID|-3.32|114.59|2
Göteborg|SE|57.71|11.97|2
Shihezi|CN|44.30|86.04|2
Bucaramanga|CO|7.13|-73.12|2
South Boston|US|42.33|-71.05|2
Kuching|MY|1.55|110.33|2
Poznań|PL|52.41|16.93|2
Málaga|ES|36.72|-4.42|2
Bouaké|CI|7.69|-5.03|2
Nyala|SD|12.05|24.88|2
Asmara|ER|15.34|38.93|1
Sokoto|NG|13.06|5.24|2
Uberlândia|BR|-18.92|-48.28|2
Onitsha|NG|6.15|6.79|2
Honchō|JP|35.70|139.99|2
Albuquerque|US|35.08|-106.65|2
Hamhŭng|KP|39.92|127.54|2
Sorocaba|BR|-23.50|-47.46|2
Helsinki|FI|60.17|24.94|1
Warangal|IN|18.00|79.58|2
Santiago de Cuba|CU|20.02|-75.83|2
Siping|CN|43.16|124.38|2
Kagoshima|JP|31.57|130.55|2
Surakarta|ID|-7.56|110.83|2
Huai'an|CN|33.59|119.02|2
Bhavnagar|IN|21.76|72.15|2
Mar del Plata|AR|-38.00|-57.56|2
Bahawalpur|PK|29.40|71.68|2
Zahedan|IR|29.50|60.86|2
Aden|YE|12.78|45.04|2
Nanded|IN|19.16|77.31|2
Orenburg|RU|51.77|55.10|2
Changwon|KR|35.23|128.68|2
Pristina|XK|42.67|21.17|1
Jiamusi|CN|46.80|130.32|2
Antipolo|PH|14.63|121.12|2
Neijiang|CN|29.58|105.06|2
Bremen|DE|53.08|8.81|2
Meknès|MA|33.89|-5.55|2
Banqiao|TW|25.01|121.47|2
Sargodha|PK|32.09|72.67|2
Bangui|CF|4.36|18.55|1
Vilnius|LT|54.69|25.28|1
Yangzhou|CN|32.40|119.44|2
Novokuznetsk|RU|53.76|87.11|2
Kisangani|CD|0.52|25.19|2
Port Said|EG|31.27|32.30|2
Mersin|TR|36.81|34.64|2
Tuxtla|MX|16.76|-93.11|2
Raurkela|IN|22.22|84.86|2
Warri|NG|5.52|5.75|2
Guli|CN|28.88|120.03|2
Ebute Ikorodu|NG|6.60|3.49|2
Tanggu|CN|39.02|117.65|2
Jiangmen|CN|22.58|113.08|2
Cuauhtémoc|MX|19.45|-99.15|2
Tucson|US|32.22|-110.93|2
Nashville|US|36.17|-86.78|2
Ta’if|SA|21.27|40.42|2
Beira|MZ|-19.84|34.84|2
Guntur|IN|16.30|80.46|2
Touba|SN|14.85|-15.88|2
Québec|CA|46.81|-71.21|2
Hamadān|IR|34.80|48.51|2
Cangzhou|CN|38.32|116.87|2
San Salvador|SV|13.69|-89.19|1
Dehra Dūn|IN|30.32|78.03|2
Cuiabá|BR|-15.60|-56.10|2
Petaling Jaya|MY|3.11|101.61|2
Macau|MO|22.20|113.55|1
Bhayandar|IN|19.30|72.85|2
Esenler|TR|41.04|28.88|2
Ryazan’|RU|54.63|39.69|2
Fresno|US|36.75|-119.77|2
Hamilton|CA|43.25|-79.85|2
Tyumen|RU|57.15|65.53|2
Durgapur|IN|23.52|87.31|2
Victoria de Durango|MX|24.02|-104.66|2
Ajmer|IN|26.45|74.64|2
Lisbon|PT|38.72|-9.13|1
Changde|CN|29.03|111.70|2
Jiaozuo|CN|35.24|113.23|2
Ulhasnagar|IN|19.22|73.15|2
Kolhāpur|IN|16.70|74.23|2
Lipetsk|RU|52.60|39.57|2
Siliguri|IN|26.71|88.43|2
Hannover|DE|52.37|9.73|2
Eskişehir|TR|39.78|30.52|2
Āzādshahr|IR|34.79|48.57|2
Salta|AR|-24.79|-65.41|2
Penza|RU|53.20|45.00|2
Tembisa|ZA|-26.00|28.23|2
Bilimora|IN|20.77|72.96|2
Mykolayiv|UA|46.97|32.00|2
Aparecida de Goiânia|BR|-16.82|-49.24|2
Puente Alto|CL|-33.61|-70.58|2
Makati City|PH|14.55|121.03|2
Tonghua|CN|41.72|125.93|2
Naberezhnyye Chelny|RU|55.73|52.41|2
Leicester|GB|52.64|-1.13|2
Wuhu|CN|31.34|118.37|2
Niigata|JP|37.89|139.01|2
Karol Bāgh|IN|28.65|77.19|2
Leipzig|DE|51.34|12.37|2
Kalininskiy|RU|60.00|30.39|2
Duisburg|DE|51.43|6.77|2
Āsansol|IN|23.68|86.98|2
Arāk|IR|34.09|49.70|2
Astrakhan|RU|46.35|48.04|2
Zhuhai|CN|22.28|113.57|2
Pohang|KR|36.03|129.36|2
Nürnberg|DE|49.45|11.08|2
Shashi|CN|30.31|112.24|2
Makhachkala|RU|42.98|47.50|2
Cimahi|ID|-6.87|107.54|2
Wuwei|CN|37.93|102.63|2
Jamnagar|IN|22.47|70.07|2
Sacramento|US|38.58|-121.49|2
Aracaju|BR|-10.91|-37.07|2
Ajman City|AE|25.40|55.48|2
Jianshui|CN|24.28|101.22|2
Port Sudan|SD|19.62|37.22|2
Santa Fe|AR|-31.65|-60.71|2
San Pedro Sula|HN|15.50|-88.03|2
Toluca|MX|19.29|-99.65|2
Ciudad López Mateos|MX|19.56|-99.26|2
Suez|EG|29.97|32.53|2
Dresden|DE|51.05|13.74|2
Tomsk|RU|56.50|84.97|2
Masina|CD|-4.38|15.39|2
Sahāranpur|IN|29.97|77.55|2
Cuautitlán Izcalli|MX|19.64|-99.22|2
Gulbarga|IN|17.34|76.84|2
Bhātpāra|IN|22.87|88.40|2
Najaf|IQ|32.03|44.35|2
Feira de Santana|BR|-12.27|-38.97|2
Shah Alam|MY|3.09|101.53|2
Mariupol|UA|47.10|37.54|2
Himeji|JP|34.82|134.70|2
Homyel'|BY|52.43|30.98|2
Qionghai|CN|19.24|110.46|2
Okene|NG|7.55|6.24|2
Uijeongbu-si|KR|37.74|127.05|2
East London|ZA|-33.02|27.91|2
Yazd|IR|31.90|54.37|2
Hargeysa|SO|9.56|44.06|2
Sialkot|PK|32.49|74.53|2
Kemerovo|RU|55.33|86.08|2
Yichang|CN|30.71|111.28|2
Hwaseong-si|KR|37.21|126.82|2
Kansas City|US|39.10|-94.58|2
Yinchuan|CN|38.47|106.27|2
Skopje|MK|42.00|21.43|1
Vereeniging|ZA|-26.67|27.93|2
The Hague|NL|52.08|4.30|2
Long Beach|US|33.77|-118.19|2
Mixco|GT|14.63|-90.61|2
Lyon|FR|45.75|4.85|2
Londrina|BR|-23.31|-51.16|2
Mesa|US|33.42|-111.82|2
Jiaojiang|CN|28.70|121.47|2
Matsudo|JP|35.78|139.90|2
Juiz de Fora|BR|-21.76|-43.35|2
Nishinomiya-hama|JP|34.72|135.33|2
Tula|RU|54.20|37.62|2
Staten Island|US|40.56|-74.14|2
Kawaguchi|JP|35.81|139.71|2
Ciudad Apodaca|MX|25.78|-100.19|2
Zunyi|CN|27.69|106.91|2
Jiaxing|CN|30.75|120.75|2
Belford Roxo|BR|-22.76|-43.40|2
Jammu|IN|32.74|74.87|2
Liaoyuan|CN|42.90|125.14|2
Edinburgh|GB|55.95|-3.20|2
Atlanta|US|33.75|-84.39|2
Kananga|CD|-5.90|22.42|2
Bloemfontein|ZA|-29.12|26.21|2
Xiangyang|CN|32.04|112.14|2
Gdańsk|PL|54.35|18.65|2
Calabar|NG|4.96|8.33|2
Dadukou|CN|26.55|101.71|2
Joinville|BR|-26.30|-48.85|2
Ḩamāh|SY|35.13|36.76|2
Kurnool|IN|15.83|78.04|2
Antwerpen|BE|51.22|4.40|2
Kanazawa|JP|36.60|136.62|2
Karabağlar|TR|38.37|27.14|2
Zamboanga|PH|6.91|122.07|2
Kirov|RU|58.60|49.66|2
Ujjain|IN|23.18|75.78|2
Kota Kinabalu|MY|5.97|116.07|2
Colorado Springs|US|38.83|-104.82|2
Niterói|BR|-22.88|-43.10|2
Hengshui|CN|37.73|115.70|2
Tabuk|SA|28.40|36.57|2
Pontianak|ID|-0.03|109.33|2
Leeds|GB|53.80|-1.55|2
Namp’o|KP|38.74|125.41|2
Bacolod City|PH|10.67|122.95|2
São João de Meriti|BR|-22.80|-43.37|2
Mansilingan|PH|10.63|122.98|2
Virginia Beach|US|36.85|-75.98|2
Rāmgundam|IN|18.80|79.45|2
Luhansk|UA|48.57|39.32|2
Manado|ID|1.48|124.85|2
Karagandy|KZ|49.80|73.10|2
Raleigh|US|35.77|-78.64|2
Jining|CN|35.41|116.58|2
Constantine|DZ|36.37|6.61|2
Wenshan City|CN|23.36|104.25|2
Juba|SS|4.85|31.58|1
Muratpaşa|TR|36.89|30.76|2
Utsunomiya|JP|36.57|139.88|2
Heroica Matamoros|MX|25.88|-97.50|2
Şanlıurfa|TR|37.17|38.79|2
Chengde|CN|40.95|117.96|2
Ōita|JP|33.23|131.60|2
Cardiff|GB|51.48|-3.18|2
San Juan|AR|-31.54|-68.54|2
Cheboksary|RU|56.13|47.25|2
Boksburg|ZA|-26.21|28.26|2
Cagayan de Oro|PH|8.48|124.65|2
Omaha|US|41.26|-95.94|2
Matsuyama|JP|33.84|132.77|2
San Nicolás de los Garza|MX|25.74|-100.30|2
Amagasaki|JP|34.72|135.42|2
Carrefour|HT|18.54|-72.40|2
Shyamnagar|IN|22.83|88.37|2
Dasmariñas|PH|14.33|120.94|2
Malatya|TR|38.35|38.32|2
Miami|US|25.77|-80.19|2
Nangi|IN|22.51|88.22|2
Pereira|CO|4.81|-75.70|2
Kozhikode|IN|11.25|75.78|2
Mawlamyine|MM|16.49|97.63|2
Iquitos|PE|-3.75|-73.25|2
Kurashiki|JP|34.58|133.77|2
Sunch’ŏn|KP|39.43|125.93|2
Sultangazi|TR|41.11|28.87|2
Garoua|CM|9.30|13.40|2
Murcia|ES|37.99|-1.13|2
Mwanza|TZ|-2.52|32.90|2
Uyo|NG|5.05|7.93|2
Bei’an|CN|48.27|126.60|2
Kousséri|CM|12.08|15.03|2
Mālegaon|IN|20.55|74.53|2
Davangere|IN|14.47|75.93|2
Kaliningrad|RU|54.71|20.51|2
Karbala|IQ|32.62|44.02|2
Masan|KR|35.13|126.83|2
Ananindeua|BR|-1.37|-48.37|2
Balikpapan|ID|-1.27|116.83|2
Brampton|CA|43.68|-79.77|2
Toulouse|FR|43.60|1.44|2
Tel Aviv|IL|32.08|34.78|2
Namangan|UZ|41.00|71.67|2
Katsina|NG|12.99|7.60|2
Welkom|ZA|-27.98|26.74|2
Santa Marta|CO|11.24|-74.20|2
Al Maḩallah al Kubrá|EG|30.97|31.17|2
Venustiano Carranza|MX|19.44|-99.10|2
Jalgaon|IN|21.00|75.57|2
Yokosuka|JP|35.28|139.67|2
Akola|IN|20.71|77.00|2
Belgaum|IN|15.85|74.50|2
Veracruz|MX|19.18|-96.14|2
East Jerusalem|PS|31.78|35.23|2
Luqiao|CN|28.58|121.37|2
Bryansk|RU|53.25|34.37|2
Maltepe|TR|40.94|29.16|2
Al Kharj|SA|24.16|47.33|2
Barcelona|VE|10.14|-64.69|2
Chaozhou|CN|23.65|116.62|2
Xalapa de Enríquez|MX|19.53|-96.92|2
Ado-Ekiti|NG|7.62|5.22|2
Bratislava|SK|48.15|17.11|1
Gaya|IN|24.80|85.00|2
Udaipur|IN|24.59|73.71|2
Likasi|CD|-10.98|26.74|2
Luxor|EG|25.70|32.64|2
Ibagué|CO|4.44|-75.23|2
Shaoxing|CN|30.00|120.58|2
Ivanovo|RU|57.00|40.97|2
Erzurum|TR|39.91|41.28|2
Akure|NG|7.25|5.19|2
Asyūţ|EG|27.18|31.18|2
Jambi City|ID|-1.60|103.62|2
Al Manşūrah|EG|31.04|31.38|2
Oakland|US|37.80|-122.27|2
Korba|IN|22.35|82.70|2
Bokāro|IN|23.79|85.96|2
San Juan|PR|18.47|-66.11|1
Kolwezi|CD|-10.71|25.47|2
Auckland|NZ|-36.85|174.76|2
Sukkur|PK|27.70|68.86|2
Mangalore|IN|12.92|74.86|2
Luohe|CN|33.56|114.04|2
Pasay|PH|14.54|121.00|2
Sevastopol|UA|44.61|33.52|2
Azcapotzalco|MX|19.49|-99.19|2
Shymkent|KZ|42.30|69.60|2
Yangquan|CN|37.86|113.56|2
Magnitogorsk|RU|53.42|59.05|2
Jhānsi|IN|25.46|78.58|2
Florianópolis|BR|-27.60|-48.55|2
Wandsbek|DE|53.58|10.08|2
Santos|BR|-23.96|-46.33|2
Maturín|VE|9.75|-63.18|2
Minneapolis|US|44.98|-93.26|2
Thoothukudi|IN|8.77|78.13|2
Ardabīl|IR|38.25|48.29|2
Nagasaki|JP|32.75|129.88|2
Chaoyang|CN|41.57|120.46|2
Gaza|PS|31.50|34.47|2
Kursk|RU|51.74|36.19|2
Tonalá|MX|20.62|-103.23|2
Jeju City|KR|33.51|126.52|2
Panamá|PA|8.99|-79.52|1
Xochimilco|MX|19.25|-99.10|2
Szczecin|PL|53.43|14.55|2
Biên Hòa|VN|10.94|106.82|2
Villa Nueva|GT|14.53|-90.59|2
Ribeirão das Neves|BR|-19.77|-44.09|2
Hirakata|JP|34.81|135.65|2
Oujda-Angad|MA|34.68|-1.91|2
Tanda|EG|30.79|31.00|2
Newcastle|ZA|-27.76|29.93|2
Nellore|IN|14.45|79.99|2
Hsinchu|TW|24.80|120.97|2
Jixi|CN|45.30|130.96|2
Zanzibar|TZ|-6.16|39.20|2
Tulsa|US|36.15|-95.99|2
Taoyuan City|TW|24.99|121.30|2
Kassala|SD|15.45|36.40|2
Lekki|NG|6.41|4.09|2
Palma|ES|39.57|2.65|2
Kitwe|ZM|-12.80|28.21|2
Nasiriyah|IQ|31.06|46.26|2
Tver|RU|56.86|35.90|2
West Jerusalem|IL|31.78|35.22|2
Machida|JP|35.54|139.45|2
Yangjiang|CN|21.86|111.96|2
Khmelnytskyi|UA|49.42|27.00|2
Gifu-shi|JP|35.42|136.76|2
Tiruppur|IN|11.12|77.35|2
Keelung|TW|25.13|121.74|2
Al Hoceïma|MA|35.25|-3.94|2
Manchester|GB|53.48|-2.24|2
Surrey|CA|49.11|-122.83|2
Vila Velha|BR|-20.33|-40.29|2
Weifang|CN|36.71|119.10|2
Fujisawa|JP|35.35|139.48|2
Ndola|ZM|-12.96|28.64|2
Kollam|IN|8.88|76.58|2
Serra|BR|-20.13|-40.31|2
Samsun|TR|41.28|36.34|2
Tallinn|EE|59.44|24.75|1
Bamenda|CM|5.96|10.15|2
El Obeid|SD|13.18|30.22|2
Bello|CO|6.34|-75.56|2
Xinpu|CN|34.60|119.16|2
Sandakan|MY|5.84|118.12|2
Buraydah|SA|26.33|43.97|2
Kandahār|AF|31.61|65.71|2
Diadema|BR|-23.69|-46.62|2
Wichita|US|37.69|-97.34|2
New Orleans|US|29.95|-90.08|2
Comilla|BD|23.46|91.19|2
Samut Prakan|TH|13.60|100.60|2
Nampula|MZ|-15.12|39.27|2
Arlington|US|32.74|-97.11|2
Cleveland|US|41.50|-81.70|2
Bissau|GW|11.86|-15.60|1
Iloilo|PH|10.70|122.56|2
Khamis Mushait|SA|18.30|42.73|2
Campos dos Goytacazes|BR|-21.75|-41.33|2
Resistencia|AR|-27.46|-58.98|2
Mişrātah|LY|32.38|15.09|2
Mauá|BR|-23.67|-46.46|2
Abomey-Calavi|BJ|6.45|2.36|2
Bochum|DE|51.48|7.22|2
Benito Juárez|MX|19.37|-99.16|2
Sector 3|RO|44.42|26.17|2
Toyonaka|JP|34.78|135.47|2
Iztacalco|MX|19.40|-99.10|2
Betim|BR|-19.97|-44.20|2
Fukuyama|JP|34.48|133.37|2
N’dalatando|AO|-9.30|14.91|2
Delmas 73|HT|18.54|-72.30|2
Pasto|CO|1.21|-77.28|2
Batman|TR|37.89|41.13|2
Wellington|NZ|-41.29|174.78|1
Las Palmas de Gran Canaria|ES|28.10|-15.41|2
Mazatlán|MX|23.23|-106.41|2
Caxias do Sul|BR|-29.17|-51.18|2
Nizhny Tagil|RU|57.92|59.97|2
Irapuato|MX|20.68|-101.36|2
Bochum-Hordel|DE|51.50|7.18|2
Dezhou|CN|37.45|116.31|2
Krugersdorp|ZA|-26.09|27.78|2
Pānihāti|IN|22.69|88.37|2
Shibganj|BD|25.00|89.32|2
Toyohashi|JP|34.77|137.38|2
Zhoukou|CN|33.63|114.63|2
Laval|CA|45.57|-73.69|2
Huancayo|PE|-12.07|-75.20|2
Makiyivka|UA|48.05|37.93|2
Putian|CN|25.44|119.01|2
Kahramanmaraş|TR|37.58|36.93|2
Minato|JP|34.22|135.15|2
Tirana|AL|41.33|19.82|1
São José do Rio Preto|BR|-20.82|-49.38|2
Kaunas|LT|54.90|23.91|2
Nuevo Laredo|MX|27.48|-99.52|2
Bakersfield|US|35.37|-119.02|2
Zhangjiakou Shi Xuanhua Qu|CN|40.61|115.04|2
Seremban|MY|2.73|101.94|2
Miguel Hidalgo|MX|19.43|-99.20|2
Stoke-on-Trent|GB|53.00|-2.19|2
Pingxiang|CN|27.62|113.85|2
Van|TR|38.49|43.38|2
Honolulu|US|21.31|-157.86|2
Abadan|IR|30.34|48.30|2
Fenghuang|CN|27.94|109.60|2
Puerto La Cruz|VE|10.21|-64.63|2
Brno|CZ|49.20|16.61|2
Mahilyow|BY|53.92|30.34|2
Natore|BD|24.41|88.99|2
Tampa|US|27.95|-82.46|2
Sector 6|RO|44.44|26.02|2
Canberra|AU|-35.28|149.13|1
Nara-shi|JP|34.69|135.80|2
Ahmadnagar|IN|19.09|74.74|2
Dhūlia|IN|20.90|74.78|2
Olinda|BR|-8.01|-34.86|2
Kenitra|MA|34.26|-6.58|2
Bydgoszcz|PL|53.12|18.01|2
Kuantan|MY|3.81|103.33|2
Bologna|IT|44.49|11.34|2
Cheonan|KR|36.81|127.15|2
Petare|VE|10.48|-66.81|2
Larkana|PK|27.56|68.21|2
Al Qadarif|SD|14.03|35.38|2
Christchurch|NZ|-43.53|172.63|2
Stavropol’|RU|45.04|41.97|2
Toyota|JP|35.08|137.15|2
Manukau City|NZ|-36.99|174.88|2
Zhaoqing|CN|23.05|112.46|2
Ataşehir|TR|40.98|29.12|2
Bhāgalpur|IN|25.24|86.97|2
Shekhupura|PK|31.71|73.99|2
Carapicuíba|BR|-23.52|-46.84|2
Wuppertal|DE|51.26|7.15|2
Tamale|GH|9.40|-0.84|2
Ulan-Ude|RU|51.83|107.61|2
Nagano|JP|36.65|138.18|2
Bobo-Dioulasso|BF|11.18|-4.30|2
Lublin|PL|51.25|22.57|2
Huocheng|CN|44.05|80.87|2
Aurora|US|39.73|-104.83|2
Coventry|GB|52.41|-1.51|2
Halifax|CA|44.65|-63.57|2
Anqing|CN|30.51|117.05|2
Taraz|KZ|42.90|71.37|2
San Jose del Monte|PH|14.81|121.05|2
Manizales|CO|5.07|-75.52|2
Kwangmyŏng|KR|37.48|126.87|2
Zanjān|IR|36.68|48.50|2
Iwaki|JP|37.05|140.88|2
Bacoor|PH|14.46|120.94|2
Asahikawa|JP|43.77|142.36|2
Xico|MX|19.27|-98.95|2
Kimhae|KR|35.23|128.88|2
Arkhangel’sk|RU|64.54|40.54|2
Ambon|ID|-3.70|128.18|2
Samarinda|ID|-0.49|117.15|2
Benito Juarez|MX|19.40|-99.16|2
Bilbao|ES|43.26|-2.93|2
Santiago del Estero|AR|-27.80|-64.26|2
Takatsuki|JP|34.85|135.62|2
Thessaloníki|GR|40.64|22.93|2
Villahermosa|MX|17.99|-92.93|2
Barinas|VE|8.62|-70.21|2
Neiva|CO|2.93|-75.28|2
Ciudad General Escobedo|MX|25.80|-100.32|2
Okazaki|JP|34.95|137.17|2
Bandar Abbas|IR|27.19|56.28|2
Vinnytsia|UA|49.23|28.48|2
Ras Al Khaimah City|AE|25.79|55.94|2
Anshun|CN|26.25|105.93|2
Suita|JP|34.76|135.52|2
Wakayama|JP|34.23|135.17|2
Anaheim|US|33.84|-117.91|2
Hualien City|TW|23.98|121.60|2
Lapu-Lapu City|PH|10.31|123.95|2
Punāsa|IN|22.24|76.39|2
Diepsloot|ZA|-25.93|28.01|2
Muzaffarnagar|IN|29.47|77.70|2
Florence|IT|43.78|11.25|2
Sanandaj|IR|35.31|47.00|2
Latur|IN|18.40|76.57|2
Campina Grande|BR|-7.23|-35.88|2
Etobicoke|CA|43.65|-79.57|2
Camagüey|CU|21.38|-77.92|2
London|CA|42.98|-81.23|2
Chifeng|CN|42.27|118.96|2
Hŭngnam|KP|39.83|127.62|2
Nur-Sultan|KZ|51.18|71.45|1
Sector 2|RO|44.45|26.13|2
Belgorod|RU|50.61|36.58|2
Kosti|SD|13.16|32.66|2
Taihecun|CN|45.76|130.85|2
Doha|QA|25.29|51.53|1
Turmero|VE|10.23|-67.47|2
Kurgan|RU|55.45|65.33|2
Rangpur|BD|25.75|89.25|2
Bhimbar|PK|32.97|74.08|2
Vitebsk|BY|55.19|30.20|2
Iligan|PH|8.23|124.24|2
Soledad|CO|10.92|-74.76|2
Shiqi|CN|22.52|113.39|2
Piracicaba|BR|-22.73|-47.65|2
Zürich|CH|47.37|8.55|2
Kūkatpalli|IN|17.48|78.41|2
Jhang Sadr|PK|31.27|72.32|2
Arusha|TZ|-3.37|36.68|2
Ambattūr|IN|13.10|80.16|2
Kōriyama|JP|37.40|140.38|2
Plovdiv|BG|42.15|24.75|2
Celaya|MX|20.52|-100.82|2
Chitungwiza|ZW|-18.01|31.08|2
Kashiwa|JP|35.86|139.98|2
Latakia|SY|35.53|35.79|2
Aksu|CN|41.18|80.28|2
Serekunda|GM|13.44|-16.68|2
Tokorozawa|JP|35.80|139.47|2
Corrientes|AR|-27.47|-58.83|2
Kaluga|RU|54.53|36.28|2
Macapá|BR|0.04|-51.07|2
West Raleigh|US|35.79|-78.66|2
Cuernavaca|MX|18.93|-99.23|2
Nice|FR|43.70|7.27|2
Kaesŏng|KP|37.97|126.55|2
Ciudad Bolívar|VE|8.13|-63.54|2
Kawagoe|JP|35.91|139.49|2
Tungi|BD|23.89|90.40|2
Krasnogvargeisky|RU|59.97|30.48|2
Randburg|ZA|-26.09|28.00|2
Bellary|IN|15.14|76.92|2
Itaquaquecetuba|BR|-23.49|-46.35|2
Simferopol|UA|44.96|34.11|2
Kochi|JP|33.55|133.53|2
Sunderland|GB|54.90|-1.38|2
Santa Ana|US|33.75|-117.87|2
Bauru|BR|-22.31|-49.06|2
San José|CR|9.93|-84.08|1
Alicante|ES|38.35|-0.48|2
Takamatsu|JP|34.33|134.05|2
Tieling|CN|42.29|123.84|2
Qazvin|IR|36.27|50.00|2
Muzaffarpur|IN|26.12|85.39|2
Kāmārhāti|IN|22.67|88.37|2
Tepic|MX|21.51|-104.90|2
Wad Medani|SD|14.40|33.52|2
Jincheng|CN|35.50|112.83|2
Montes Claros|BR|-16.73|-43.86|2
Bielefeld|DE|52.03|8.53|2
Bujumbura|BI|-3.38|29.36|2
Mandaue City|PH|10.32|123.92|2
Khorramshahr|IR|30.44|48.18|2
Mathura|IN|27.50|77.67|2
Khorramabad|IR|33.49|48.36|2
Soyapango|SV|13.71|-89.14|2
Patiāla|IN|30.34|76.39|2
Wŏnsan|KP|39.15|127.44|2
Brent|GB|51.55|-0.30|2
Pavlodar|KZ|52.28|76.97|2
Córdoba|ES|37.89|-4.77|2
Chānda|IN|19.95|79.30|2
Canoas|BR|-29.92|-51.18|2
Sochi|RU|43.60|39.73|2
Chongjin|KP|41.80|129.78|2
Yanji|CN|42.91|129.51|2
Bhīlwāra|IN|25.35|74.64|2
Tétouan|MA|35.58|-5.37|2
Mogi das Cruzes|BR|-23.52|-46.19|2
Toyama|JP|36.70|137.22|2
Piura|PE|-5.19|-80.63|2
Birkenhead|GB|53.39|-3.01|2
Thrissur|IN|10.52|76.22|2
Brahmapur|IN|19.31|84.79|2
São Vicente|BR|-23.96|-46.39|2
Orël|RU|52.97|36.08|2
Corpus Christi|US|27.80|-97.40|2
Suizhou|CN|31.71|113.36|2
Posadas|AR|-27.37|-55.90|2
Al ‘Amārah|IQ|31.84|47.14|2
Volzhskiy|RU|48.79|44.78|2
Riverside|US|33.95|-117.40|2
Ixtapaluca|MX|19.32|-98.88|2
Villavicencio|CO|4.14|-73.63|2
Jundiaí|BR|-23.19|-46.88|2
San Miguelito|PA|9.05|-79.47|2
Smolensk|RU|54.78|32.04|2
Ciudad del Este|PY|-25.51|-54.61|2
Pelotas|BR|-31.77|-52.34|2
Kherson|UA|46.66|32.62|2
Shāhjānpur|IN|27.88|79.91|2
Akita|JP|39.72|140.12|2
Thiès|SN|14.79|-16.93|2
Maroua|CM|10.59|14.32|2
Morón|AR|-34.65|-58.62|2
Anápolis|BR|-16.33|-48.95|2
Shimoga|IN|13.93|75.57|2
Samarkand|UZ|39.65|66.96|2
Murmansk|RU|68.98|33.09|2
Islington|GB|51.54|-0.10|2
Holguín|CU|20.89|-76.26|2
Ust-Kamenogorsk|KZ|49.97|82.61|2
Ad Dīwānīyah|IQ|31.99|44.93|2
Shangrao|CN|28.45|117.94|2
Mataram|ID|-8.58|116.12|2
Andijon|UZ|40.78|72.34|2
Reading|GB|51.46|-0.97|2
Iaşi|RO|47.17|27.60|2
Valladolid|ES|41.66|-4.72|2
Poltava|UA|49.59|34.54|2
New Delhi|IN|28.64|77.22|1
Koshigaya|JP|35.89|139.79|2
Vladikavkaz|RU|43.04|44.67|2
Hrodna|BY|53.69|23.83|2
Katowice|PL|50.26|19.03|2
Rohtak|IN|28.89|76.59|2
Baicheng|CN|45.61|122.82|2
Chimbote|PE|-9.09|-78.58|2
Cluj-Napoca|RO|46.77|23.60|2
Calamba|PH|14.21|121.17|2
Bauchi|NG|10.31|9.84|2
Cherepovets|RU|59.13|37.90|2
St. Louis|US|38.63|-90.20|2
Armenia|CO|4.53|-75.68|2
Al Kūt|IQ|32.51|45.82|2
Timişoara|RO|45.75|21.23|2
Vologda|RU|59.22|39.88|2
Şişli|TR|41.06|28.99|2
Lexington-Fayette|US|38.05|-84.46|2
Kingston upon Hull|GB|53.74|-0.34|2
Soacha|CO|4.58|-74.22|2
Temara|MA|33.93|-6.91|2
Preston|GB|53.76|-2.70|2
Ganja|AZ|40.68|46.36|2
Lianshan|CN|40.76|120.85|2
Denizli|TR|37.77|29.09|2
Ikeja|NG|6.60|3.34|2
Bonn|DE|50.73|7.10|2
Ostrava|CZ|49.83|18.28|2
Varna|BG|43.22|27.92|2
Vitória|BR|-20.32|-40.34|2
Wusong|CN|30.95|117.78|2
Iligan City|PH|8.25|124.40|2
Cusco|PE|-13.52|-71.97|2
Maringá|BR|-23.43|-51.94|2
Miyazaki|JP|31.92|131.42|2
Percut|ID|3.63|98.86|2
Pucallpa|PE|-8.38|-74.55|2
Jingdezhen|CN|29.29|117.21|2
Guarujá|BR|-23.99|-46.26|2
Sariwŏn|KP|38.51|125.76|2
Vladimir|RU|56.14|40.40|2
Antofagasta|CL|-23.65|-70.40|2
Botshabelo|ZA|-29.27|26.73|2
Bengkulu|ID|-3.80|102.27|2
Butuan|PH|8.95|125.54|2
Tampico|MX|22.29|-97.88|2
Oshawa|CA|43.90|-78.85|2
Cabuyao|PH|14.27|121.13|2
Chita|RU|52.03|113.50|2
Newcastle|AU|-32.93|151.78|2
Valledupar|CO|10.46|-73.25|2
Biskra|DZ|34.85|5.73|2
Mannheim|DE|49.49|8.47|2
Chernihiv|UA|51.51|31.28|2
Irbid|JO|32.56|35.85|2
Tumkūr|IN|13.34|77.10|2
Chinju|KR|35.19|128.08|2
Newport|GB|51.59|-3.00|2
Tawau|MY|4.24|117.89|2
Shengli|CN|37.46|118.49|2
Fīrozābād|IN|27.15|78.40|2
Al Fayyūm|EG|29.31|30.84|2
Porto Velho|BR|-8.76|-63.90|2
San Salvador de Jujuy|AR|-24.19|-65.30|2
Brakpan|ZA|-26.24|28.37|2
Stockton|US|37.96|-121.29|2
Mandaluyong City|PH|14.58|121.04|2
Nizāmābād|IN|18.67|78.10|2
Kulti|IN|23.73|86.84|2
Ciudad Victoria|MX|23.74|-99.15|2
Tláhuac|MX|19.29|-99.01|2
Franca|BR|-20.54|-47.40|2
Rājahmundry|IN|17.01|81.78|2
Pittsburgh|US|40.44|-80.00|2
Craiova|RO|44.32|23.80|2
Constanţa|RO|44.18|28.63|2
Saransk|RU|54.18|45.17|2
Mazār-e Sharīf|AF|36.71|67.11|2
Barddhamān|IN|23.26|87.86|2
Malmö|SE|55.61|13.00|2
Gujrat|PK|32.57|74.08|2
Naha|JP|26.22|127.68|2
Brest|BY|52.10|23.69|2
Mardan|PK|34.20|72.05|2
Surgut|RU|61.25|73.42|2
Swansea|GB|51.62|-3.94|2
Xinyuan|CN|43.43|83.25|2
Yangshuo|CN|24.78|110.49|2
Kyzylorda|KZ|44.85|65.51|2
George Town|MY|5.41|100.34|2
Biñan|PH|14.34|121.08|2
Malir Cantonment|PK|24.94|67.21|2
Winejok|SS|9.01|27.57|2
Batikent|TR|39.97|32.73|2
Mérida|VE|8.59|-71.16|2
Angeles City|PH|15.15|120.58|3
Bradford|GB|53.79|-1.75|3
Santol|PH|15.16|120.57|3
Anchorage|US|61.22|-149.90|3
Ciudad Obregón|MX|27.49|-109.94|3
Kasugai|JP|35.25|136.97|3
Jember|ID|-8.17|113.70|3
Aomori|JP|40.82|140.73|3
Ōtsu|JP|35.00|135.87|3
Bārāsat|IN|22.72|88.48|3
Elazığ|TR|38.67|39.22|3
Okanagan|CA|50.36|-119.35|3
Cherkasy|UA|49.43|32.06|3
Vigo|ES|42.23|-8.72|3
Akashi|JP|34.66|135.01|3
Bāli|IN|22.65|88.34|3
Cincinnati|US|39.13|-84.51|3
Hisar|IN|29.15|75.72|3
Rāmpur|IN|28.81|79.03|3
Yokkaichi|JP|34.97|136.62|3
Yeosu|KR|34.76|127.66|3
Southend-on-Sea|GB|51.54|0.71|3
Morioka|JP|39.70|141.15|3
Viña del Mar|CL|-33.02|-71.55|3
Sumy|UA|50.92|34.80|3
Fukushima|JP|37.75|140.47|3
Galaţi|RO|45.44|28.05|3
Blumenau|BR|-26.92|-49.07|3
Greater Noida|IN|28.50|77.54|3
Noida|IN|28.58|77.33|3
Foz do Iguaçu|BR|-25.55|-54.59|3
Al Hufūf|SA|25.36|49.59|3
Kākināda|IN|16.96|82.24|3
Pānīpat|IN|29.39|76.97|3
Semey|KZ|50.43|80.27|3
Makurdi|NG|7.73|8.52|3
Wollongong|AU|-34.42|150.89|3
Ponta Grossa|BR|-25.09|-50.16|3
Minna|NG|9.62|6.55|3
Białystok|PL|53.13|23.16|3
Mbeya|TZ|-8.90|33.45|3
Mueang Nonthaburi|TH|13.86|100.51|2
Gumi|KR|36.11|128.34|3
Tambov|RU|52.73|41.44|3
Catania|IT|37.49|15.07|3
Al Mubarraz|SA|25.41|49.59|3
Bafoussam|CM|5.48|10.42|3
Kasur|PK|31.12|74.45|3
Utrecht|NL|52.09|5.12|3
Xiuying|CN|20.00|110.29|3
Paulista|BR|-7.94|-34.87|3
Al Ḩillah|IQ|32.46|44.42|3
Limeira|BR|-22.56|-47.40|3
Parbhani|IN|19.27|76.77|3
Victoria|CA|48.44|-123.35|3
Beihai|CN|21.48|109.10|3
Huizhou|CN|23.11|114.42|3
Zeytinburnu|TR|40.99|28.90|3
Tsuen Wan|HK|22.37|114.11|2
Ironville|US|38.46|-82.69|3
Meads|US|38.41|-82.71|3
Sétif|DZ|36.19|5.41|3
Safi|MA|32.30|-9.24|3
Sinŭiju|KP|40.10|124.40|3
Sector 4|RO|44.38|26.12|3
Huế|VN|16.46|107.60|3
Darbhanga|IN|26.15|85.90|3
Marienthal|DE|53.57|10.08|3
Adapazarı|TR|40.78|30.40|3
Sultanbeyli|TR|40.96|29.27|3
Henderson|US|36.04|-114.98|3
Greensboro|US|36.07|-79.79|3
Viamão|BR|-30.08|-51.02|3
Zagazig|EG|30.59|31.50|3
Saint Paul|US|44.94|-93.09|3
Kuala Terengganu|MY|5.33|103.14|3
Ismailia|EG|30.60|32.27|3
Alto Barinas|VE|8.59|-70.23|3
Dihok|IQ|36.87|42.99|3
Karlsruhe|DE|49.01|8.40|3
Port Moresby|PG|-9.48|147.15|1
Plano|US|33.02|-96.70|3
Ichihara|JP|35.52|140.08|3
Iksan|KR|35.94|126.95|3
Nha Trang|VN|12.25|109.19|3
Suzano|BR|-23.54|-46.31|3
Alwar|IN|27.56|76.63|3
Cainta|PH|14.58|121.12|3
Pétionville|HT|18.51|-72.29|3
Maebashi|JP|36.40|139.08|3
Bilāspur|IN|22.08|82.16|3
Logan City|AU|-27.64|153.11|3
Valparaíso|CL|-33.04|-71.63|3
Palu|ID|-0.91|119.87|3
Kupang|ID|-10.17|123.61|3
Zhytomyr|UA|50.26|28.68|3
Newark|US|40.74|-74.17|3
Itagüí|CO|6.18|-75.60|3
Nicolás Romero|MX|19.64|-99.31|3
Gebze|TR|40.80|29.43|3
Narsingdi|BD|23.92|90.72|3
Batna|DZ|35.56|6.17|3
Chuzhou|CN|32.32|118.30|3
Merkezefendi|TR|37.81|29.04|3
Ichinomiya|JP|35.30|136.80|3
Tacna|PE|-18.01|-70.25|3
Hamburg-Nord|DE|53.59|9.98|3
Mingora|PK|34.78|72.36|3
Toledo|US|41.66|-83.56|3
Ensenada|MX|31.87|-116.60|3
Efon-Alaaye|NG|7.66|4.92|3
Yoshkar-Ola|RU|56.64|47.89|3
Taganrog|RU|47.24|38.90|3
Santa Teresa del Tuy|VE|10.23|-66.66|3
Horlivka|UA|48.34|38.05|3
Windsor|CA|42.30|-83.02|3
Coacalco|MX|19.63|-99.11|3
Ilesa|NG|7.63|4.74|3
Kostroma|RU|57.77|40.93|3
Gijón|ES|43.54|-5.66|3
Bari|IT|41.12|16.87|3
Lincoln|US|40.80|-96.67|3
Khomeynī Shahr|IR|32.69|51.54|3
Sfax|TN|34.74|10.76|2
Nantes|FR|47.22|-1.55|3
Cuenca|EC|-2.90|-79.00|2
Owo|NG|7.20|5.59|3
Bahía Blanca|AR|-38.72|-62.27|3
Sukabumi|ID|-6.92|106.93|3
Braşov|RO|45.65|25.61|3
Komsomolsk-on-Amur|RU|50.55|137.01|3
Hakodate|JP|41.78|140.74|3
Bab Ezzouar|DZ|36.73|3.18|3
Mokolo|CM|10.74|13.80|3
Caucaia|BR|-3.74|-38.65|3
Strasbourg|FR|48.58|7.75|3
Belfast|GB|54.60|-5.93|3
Kashgar|CN|39.47|75.99|3
Ramadi|IQ|33.42|43.31|3
Ichalkaranji|IN|16.69|74.46|3
Ibaraki|JP|34.82|135.57|3
Yao|JP|34.62|135.60|3
Herāt|AF|34.35|62.20|3
Guantánamo|CU|20.14|-75.21|3
Nal’chik|RU|43.50|43.62|3
Baguio|PH|16.42|120.59|3
Petrópolis|BR|-22.50|-43.18|3
Ar Rayyān|QA|25.29|51.42|2
Wiesbaden|DE|50.08|8.25|3
Montería|CO|8.75|-75.88|3
Ljubljana|SI|46.05|14.51|1
Hafar Al-Batin|SA|28.43|45.97|3
Kakogawachō-honmachi|JP|34.77|134.83|3
Sector 5|RO|44.39|26.07|3
Tasikmalaya|ID|-7.33|108.22|3
Bijapur|IN|16.82|75.72|3
Orlando|US|28.54|-81.38|3
Linyi|CN|35.06|118.34|3
Derby|GB|52.92|-1.48|3
San Pedro|PH|14.36|121.05|3
Münster|DE|51.96|7.63|3
Gelsenkirchen|DE|51.51|7.10|3
Mokpo|KR|34.81|126.39|3
Santa Catarina|MX|25.67|-100.46|3
Russeifa|JO|32.02|36.05|3
Windhoek|NA|-22.56|17.08|1
Tshikapa|CD|-6.42|20.80|3
Kafr ad Dawwār|EG|31.13|30.13|3
Tokushima|JP|34.07|134.57|3
Haifa|IL|32.82|34.99|3
Sterlitamak|RU|53.62|55.95|3
Ha'il|SA|27.52|41.69|3
Eixample|ES|41.39|2.16|3
Bagerhat|BD|22.66|89.79|3
Chengzhong|CN|30.94|113.55|3
Wuzhou|CN|23.48|111.32|3
Chula Vista|US|32.64|-117.08|3
Hulan Ergi|CN|47.20|123.63|3
Aizawl|IN|23.73|92.72|3
Aachen|DE|50.78|6.08|3
Sumqayıt|AZ|40.59|49.67|2
Mantampay|PH|8.17|124.22|3
Petrozavodsk|RU|61.78|34.35|3
El Daein|SD|11.46|26.13|3
Umuahia|NG|5.52|7.49|3
Uruapan|MX|19.41|-102.06|3
Jersey City|US|40.73|-74.08|3
Mianyang|CN|31.47|104.68|3
Sivas|TR|39.75|37.02|3
Witbank|ZA|-25.87|29.23|3
Aktobe|KZ|50.28|57.21|3
Paraná|AR|-31.73|-60.53|3
Jālna|IN|19.84|75.89|3
Lal Bahadur Nagar|IN|17.35|78.56|3
Mönchengladbach|DE|51.19|6.44|3
Markham|CA|43.87|-79.27|3
Dewas|IN|22.97|76.06|3
Sincelejo|CO|9.30|-75.40|3
Tongliao|CN|43.61|122.27|3
Uberaba|BR|-19.75|-47.93|3
Chandler|US|33.31|-111.84|3
Fort Wayne|US|41.13|-85.13|3
Plymouth|GB|50.37|-4.14|3
Baranagar|IN|22.64|88.38|3
Karamay|CN|45.58|84.89|3
Aral|CN|40.54|81.27|3
Nakuru|KE|-0.31|36.07|2
Cần Thơ|VN|10.04|105.79|3
Augsburg|DE|48.37|10.90|3
Hiratsuka|JP|35.33|139.34|3
Gajuwaka|IN|17.70|83.22|3
Jiujiang|CN|29.70|116.00|3
Jining|CN|41.03|113.11|3
Popayán|CO|2.44|-76.61|3
Najrān|SA|17.49|44.13|3
Mukalla|YE|14.54|49.12|3
Buffalo|US|42.89|-78.88|3
Luton|GB|51.88|-0.42|3
Pekalongan|ID|-6.89|109.68|3
Cumaná|VE|10.45|-64.18|3
Satna|IN|24.58|80.83|3
Rio Branco|BR|-9.97|-67.81|3
Durham|US|35.99|-78.90|3
Etāwah|IN|26.78|79.02|3
Gómez Palacio|MX|25.57|-103.50|3
Cascavel|BR|-24.96|-53.46|3
St. Petersburg|US|27.77|-82.68|3
L'Hospitalet de Llobregat|ES|41.36|2.10|3
Ondo|NG|7.09|4.84|3
Chimoio|MZ|-19.12|33.48|3
Irvine|US|33.67|-117.82|3
Espoo|FI|60.21|24.65|2
Latina|ES|40.39|-3.75|3
Los Mochis|MX|25.79|-109.00|3
Bratsk|RU|56.13|101.61|3
Pachuca de Soto|MX|20.12|-98.73|3
Tarsus|TR|36.92|34.89|3
Laredo|US|27.51|-99.51|3
Sari|IR|36.56|53.06|3
Durg|IN|21.19|81.28|3
Rivne|UA|50.62|26.23|3
Oaxaca|MX|17.07|-96.72|3
Soledad de Graciano Sánchez|MX|22.19|-100.94|3
Turpan|CN|42.95|89.18|3
Ikot Ekpene|NG|5.18|7.71|3
Heze|CN|35.24|115.47|3
Yamagata|JP|38.23|140.37|3
Cirebon|ID|-6.71|108.56|3
Novo Hamburgo|BR|-29.68|-51.13|3
Cox’s Bāzār|BD|21.44|92.01|3
Gdynia|PL|54.52|18.53|3
Carabanchel|ES|40.39|-3.72|3
Naihāti|IN|22.89|88.42|3
Vitória da Conquista|BR|-14.87|-40.84|3
Laohekou|CN|32.39|111.67|3
Talcahuano|CL|-36.72|-73.12|3
Richards Bay|ZA|-28.78|32.04|3
Wolverhampton|GB|52.59|-2.12|3
El Fasher|SD|13.63|25.35|3
Woodlands|SG|1.44|103.79|2
Thiès Nones|SN|14.78|-16.97|3
Dire Dawa|ET|9.59|41.87|2
Floridablanca|CO|7.06|-73.09|3
Suihua|CN|46.64|127.00|3
Barueri|BR|-23.51|-46.88|3
Borūjerd|IR|33.90|48.75|3
Eimsbüttel|DE|53.57|9.96|3
Liupanshui|CN|26.59|104.83|3
Qarchak|IR|35.43|51.58|3
Santiago de Surco|PE|-12.14|-77.01|3
Taubaté|BR|-23.03|-45.56|3
Nanyang|CN|32.99|112.53|3
San Fernando|PH|15.03|120.68|3
Morogoro|TZ|-6.82|37.66|3
Governador Valadares|BR|-18.85|-41.95|3
Tirupati|IN|13.64|79.42|3
Banda Aceh|ID|5.54|95.33|3
Wafangdian|CN|39.62|122.01|3
Sonīpat|IN|28.99|77.02|3
Santa Clara|CU|22.41|-79.96|3
Iwo|NG|7.64|4.18|3
Libertad|PH|8.94|125.50|3
Gombe|NG|10.29|11.17|3
Altona|DE|53.55|9.93|3
Āvadi|IN|13.11|80.11|3
Praia Grande|BR|-24.01|-46.40|3
Port-de-Paix|HT|19.94|-72.83|3
Colonia del Valle|MX|19.39|-99.16|3
Niš|RS|43.32|21.90|2
Singa|SD|13.15|33.93|3
San Bernardo|CL|-33.59|-70.70|3
Várzea Grande|BR|-15.65|-56.13|3
Porto|PT|41.15|-8.61|2
Volta Redonda|BR|-22.52|-44.10|3
Navotas|PH|14.67|120.95|3
Kropyvnytskyi|UA|48.51|32.26|3
Santa Maria|BR|-29.68|-53.81|3
Lubbock|US|33.58|-101.86|3
Madison|US|43.07|-89.40|3
Tehuacán|MX|18.46|-97.40|3
Fukui-shi|JP|36.06|136.22|3
Kamianske|UA|48.51|34.60|3
Montpellier|FR|43.61|3.88|3
Jimeta|NG|9.28|12.46|3
Częstochowa|PL|50.80|19.12|3
Tiruvottiyūr|IN|13.16|80.30|3
Palmira|CO|3.54|-76.30|3
Bukhara|UZ|39.77|64.43|3
City of Westminster|GB|51.50|-0.14|3
Gilbert|US|33.35|-111.79|3
Saugor|IN|23.84|78.74|3
Udon Thani|TH|17.42|102.79|3
Chemnitz|DE|50.84|12.93|3
Ica|PE|-14.07|-75.73|3
Orsk|RU|51.20|58.57|3
Vanderbijlpark|ZA|-26.71|27.84|3
San Cristóbal|VE|7.77|-72.22|3
Mito|JP|36.35|140.45|3
Norfolk|US|36.85|-76.29|3
Rizhao|CN|35.43|119.46|3
Southampton|GB|50.90|-1.40|3
Kyain Seikgyi Township|MM|15.82|98.25|3
A Coruña|ES|43.37|-8.40|3
Mau|IN|25.94|83.56|3
Shimonoseki|JP|33.95|130.95|3
Juliaca|PE|-15.50|-70.13|3
Ji’an|CN|27.12|114.98|3
Gorgān|IR|36.84|54.44|3
Nizhnevartovsk|RU|60.93|76.55|3
Braunschweig|DE|52.27|10.53|3
Hebi|CN|35.90|114.19|3
Bago|MM|17.34|96.48|3
Bihār Sharīf|IN|25.20|85.52|3
Baruta|VE|10.43|-66.88|3
Merlo|AR|-34.67|-58.73|3
Puente de Vallecas|ES|40.39|-3.66|3
Trabzon|TR|41.01|39.73|3
Jessore|BD|23.17|89.21|3
Manisa|TR|38.61|27.43|3
Louisville|US|38.25|-85.76|3
Santa Luzia|BR|-19.77|-43.85|3
Gunsan|KR|35.98|126.71|3
Wŏnju|KR|37.35|127.95|3
Musaffah|AE|24.36|54.48|3
Angarsk|RU|52.54|103.89|3
Mar’ino|RU|55.65|37.72|3
Hāpur|IN|28.73|77.78|3
Bathinda|IN|30.21|74.94|3
Deir ez-Zor|SY|35.34|40.14|3
Huayin|CN|34.57|110.07|3
Berbera|SO|10.44|45.01|2
Ojo de Agua|MX|19.68|-99.01|3
Gatineau|CA|45.48|-75.70|3
Yibin|CN|28.76|104.64|3
Neuquén|AR|-38.95|-68.06|3
Tacloban|PH|11.24|125.00|3
Novorossiysk|RU|44.72|37.77|3
Reno|US|39.53|-119.81|3
Aswan|EG|24.09|32.90|3
Winston-Salem|US|36.10|-80.24|3
Farrukhābād|IN|27.39|79.58|3
Sancaktepe|TR|41.00|29.23|3
Takasaki|JP|36.33|139.02|3
Anantapur|IN|14.68|77.61|3
Buenaventura|CO|3.88|-77.03|3
Lankaran|AZ|38.75|48.85|3
Glendale|US|33.54|-112.19|3
Fuji|JP|35.17|138.68|3
Khimki|RU|55.90|37.43|3
Blackpool|GB|53.82|-3.05|3
Xiantao|CN|30.37|113.44|3
Hachinohe|JP|40.50|141.50|3
Vaughan|CA|43.84|-79.50|3
Gravataí|BR|-29.94|-50.99|3
Neyagawa|JP|34.77|135.63|3
Magdalena Contreras|MX|19.33|-99.21|3
Nāgarpur|BD|24.06|89.88|3
Kurume|JP|33.32|130.52|3
Balıkesir|TR|39.65|27.89|3
Temuco|CL|-38.74|-72.60|3
Krefeld|DE|51.34|6.55|3
Seeb|OM|23.67|58.19|2
Bārāsat|IN|22.23|88.45|3
Århus|DK|56.16|10.21|2
Sasebo|JP|33.17|129.73|3
Batangas|PH|13.76|121.06|3
Al Jubayl|SA|27.02|49.62|3
Pathein|MM|16.78|94.73|3
Tegal|ID|-6.87|109.14|3
Hialeah|US|25.86|-80.28|3
Djougou|BJ|9.71|1.67|2
Sylhet|BD|24.90|91.87|3
Garland|US|32.91|-96.64|3
Ratlām|IN|23.33|75.04|3
Scottsdale|US|33.51|-111.90|3
Irving|US|32.81|-96.95|3
Košice|SK|48.71|21.26|2
Chernivtsi|UA|48.29|25.94|3
Dera Ghazi Khan|PK|30.05|70.64|3
Coatzacoalcos|MX|18.15|-94.44|3
Yuci|CN|37.68|112.73|3
Sant Martí|ES|41.42|2.20|3
Sahiwal|PK|30.67|73.10|3
Ternopil|UA|49.55|25.59|3
Gasteiz / Vitoria|ES|42.85|-2.67|3
Yakutsk|RU|62.03|129.73|3
Chesapeake|US|36.82|-76.27|3
Caruaru|BR|-8.28|-35.98|3
Qinā|EG|26.16|32.73|3
Boa Vista|BR|2.82|-60.67|3
Kediri|ID|-7.82|112.02|3
Georgetown|GY|6.80|-58.16|1
Ramagundam|IN|18.75|79.47|3
Kismayo|SO|-0.36|42.55|3
Ibb|YE|13.97|44.18|3
Türkmenabat|TM|39.07|63.58|2
North Las Vegas|US|36.20|-115.12|3
Granada|ES|37.19|-3.61|3
Nizhnekamsk|RU|55.64|51.82|3
Porto-Novo|BJ|6.50|2.60|1
Halle (Saale)|DE|51.48|11.98|3
Kitchener|CA|43.43|-80.51|3
Centurion|ZA|-25.86|28.19|3
Magugpo Poblacion|PH|7.45|125.80|3
Hamburg-Mitte|DE|53.55|10.02|3
Dzerzhinsk|RU|56.24|43.46|3
Takoradi|GH|4.90|-1.76|3
Kiel|DE|54.32|10.13|3
Linfen|CN|36.09|111.52|3
Fremont|US|37.55|-121.99|3
Beni|CD|0.49|29.47|3
Bordeaux|FR|44.84|-0.58|3
Gangānagar|IN|29.92|73.87|3
Chigasaki|JP|35.34|139.40|3
Gent|BE|51.05|3.72|2
Taytay|PH|14.56|121.13|3
Sōka|JP|35.84|139.80|3
Ngaoundéré|CM|7.33|13.58|3
Suncheon|KR|34.95|127.49|3
Sejong|KR|36.59|127.29|3
José C. Paz|AR|-34.52|-58.77|3
Syktyvkar|RU|61.66|50.81|3
Elche|ES|38.26|-0.70|3
Marka|SO|1.72|44.77|3
Nukus|UZ|42.45|59.61|3
Quilmes|AR|-34.73|-58.26|3
Ḩalwān|EG|29.84|31.30|3
Atani|NG|6.01|6.75|3
Milton Keynes|GB|52.04|-0.76|3
Magdeburg|DE|52.13|11.63|3
Rio Verde|BR|-17.80|-50.93|3
Nawabshah|PK|26.24|68.40|3
Tripoli|LB|34.43|35.84|2
Bharatpur|IN|27.22|77.49|3
Longueuil|CA|45.53|-73.52|3
Atsugi|JP|35.44|139.37|3
Croix-des-Bouquets|HT|18.58|-72.23|3
Uitenhage|ZA|-33.76|25.40|3
Ploieşti|RO|44.95|26.02|3
Sungai Petani|MY|5.65|100.49|3
Binjai|ID|3.60|98.49|3
Lucena|PH|13.93|121.62|3
Ipatinga|BR|-19.47|-42.54|3
Karīmnagar|IN|18.44|79.13|3
Baton Rouge|US|30.44|-91.19|3
Rạch Giá|VN|10.01|105.08|3
Lille|FR|50.63|3.06|3
Miri|MY|4.40|113.99|3
Ciudad Lineal|ES|40.45|-3.65|3
Bexley|GB|51.44|0.15|3
Sumaré|BR|-22.82|-47.27|3
Damanhūr|EG|31.03|30.47|3
Nassau|BS|25.06|-77.34|1
San Lorenzo|PY|-25.34|-57.51|2
Iquique|CL|-20.21|-70.15|3
Kremenchuk|UA|49.07|33.42|3
Puducherry|IN|11.93|79.83|3
Sosnowiec|PL|50.29|19.10|3
Diez de Octubre|CU|23.09|-82.36|3
Al Minyā|EG|28.09|30.76|3
Staryy Oskol|RU|51.30|37.84|3
Liaocheng|CN|36.46|115.98|3
Gusau|NG|12.17|6.66|3
Neue Neustadt|DE|52.15|11.63|3
Radom|PL|51.40|21.15|3
Pilar|AR|-34.46|-58.91|3
Shrīrāmpur|IN|22.75|88.34|3
Fendou|CN|46.64|124.86|3
Sabzevar|IR|36.21|57.68|3
Huambo|AO|-12.78|15.74|2
Groznyy|RU|43.31|45.69|3
Geelong|AU|-38.15|144.36|3
Rāichūr|IN|16.21|77.36|3
Huanggang|CN|23.68|117.00|3
Quthbullapur|IN|17.50|78.46|3
Mubi|NG|10.27|13.27|3
Sector 1|RO|44.49|26.05|3
Bukavu|CD|-2.49|28.84|3
Lexington|US|37.99|-84.48|3
Juazeiro do Norte|BR|-7.21|-39.32|3
Mymensingh|BD|24.76|90.41|3
Karnāl|IN|29.69|76.98|3
Roodepoort|ZA|-26.16|27.87|3
Tanga|TZ|-5.07|39.10|3
Jingling|CN|30.65|113.10|3
Sucre|BO|-19.03|-65.26|1
Nacala|MZ|-14.56|40.69|3
Ashdod|IL|31.79|34.65|3
Minamirinkan|JP|35.50|139.44|3
Oviedo|ES|43.36|-5.84|3
Paramaribo|SR|5.87|-55.17|1
Adıyaman|TR|37.76|38.28|3
Arrah|IN|25.56|84.66|3
Okara|PK|30.81|73.45|3
Nārāyanganj|BD|23.61|90.50|3
Tongchuanshi|CN|35.07|109.08|3
Imphal|IN|24.81|93.94|3
Najafābād|IR|32.63|51.37|3
Paradise|US|36.10|-115.15|3
Qarshi|UZ|38.86|65.79|3
Gosāba|IN|22.17|88.80|3
Puerto Princesa|PH|9.74|118.74|3
Xintai|CN|35.90|117.75|3
Santa Cruz de Tenerife|ES|28.47|-16.25|3
Haeju|KP|38.04|125.71|3
Graz|AT|47.07|15.45|2
Ikire|NG|7.37|4.19|3
Embu|BR|-23.65|-46.85|3
Formosa|AR|-26.18|-58.17|3
Shakhty|RU|47.71|40.21|3
Blagoveshchensk|RU|50.28|127.54|3
Olongapo|PH|14.83|120.28|3
Banja Luka|BA|44.78|17.19|2
Thị Xã Phú Mỹ|VN|10.57|107.13|3
Neyshābūr|IR|36.21|58.80|3
Wuxue|CN|29.85|115.55|3
Babruysk|BY|53.14|29.22|3
Rishon LeẔiyyon|IL|31.97|34.79|3
Campeche|MX|19.84|-90.53|3
Richmond|US|37.55|-77.46|3
Cabanatuan City|PH|15.49|120.97|3
Fuencarral-El Pardo|ES|40.50|-3.73|3
Mirzāpur|IN|25.14|82.57|3
Messina|IT|38.19|15.55|3
Dehiwala-Mount Lavinia|LK|6.84|79.87|2
Takarazuka|JP|34.80|135.36|3
Kharagpur|IN|22.34|87.33|3
Dhanbād|IN|23.80|86.44|3
Tanjore|IN|10.79|79.14|3
Badalona|ES|41.45|2.25|3
Ageoshimo|JP|35.97|139.61|3
Binangonan|PH|14.46|121.19|3
Oberhausen|DE|51.48|6.86|3
Chon Buri|TH|13.36|100.98|3
Verona|IT|45.43|10.98|3
Prokop’yevsk|RU|53.91|86.72|3
Eldoret|KE|0.52|35.27|3
Wuhai|CN|39.68|106.82|3
Bertoua|CM|4.58|13.68|3
Imperatriz|BR|-5.53|-47.49|3
San Pedro de Macorís|DO|18.45|-69.31|3
Amarnāth|IN|19.20|73.17|3
Taiping|MY|4.85|100.73|3
Alor Setar|MY|6.12|100.36|3
Purwokerto|ID|-7.42|109.23|3
Colombo|BR|-25.29|-49.22|3
Jamaica|US|40.69|-73.81|3
Rybinsk|RU|58.04|38.84|3
Hobart|AU|-42.88|147.33|3
Santa Rosa|PH|14.31|121.11|3
Kisumu|KE|-0.10|34.76|3
San Bernardino|US|34.11|-117.29|3
Imus|PH|14.43|120.94|3
Vykhino-Zhulebino|RU|55.70|37.81|3
Freiburg|DE|48.00|7.85|3
Northampton|GB|52.25|-0.88|3
Purwakarta|ID|-6.56|107.44|3
Zelenograd|RU|55.98|37.18|3
Archway|GB|51.57|-0.13|3
Mirpur Khas|PK|25.53|69.01|3
Daloa|CI|6.88|-6.45|3
Mek'ele|ET|13.50|39.48|2
Biysk|RU|52.54|85.21|3
Concepción|CL|-36.83|-73.05|3
Novi Sad|RS|45.25|19.84|2
Jinzhou|CN|39.10|121.72|3
Monclova|MX|26.91|-101.42|3
Mucumpiz|VE|8.42|-71.13|3
La Paz|MX|24.14|-110.30|3
Velikiy Novgorod|RU|58.52|31.27|3
Owerri|NG|5.48|7.03|3
Centralniy|RU|59.93|30.36|3
Shagamu|NG|6.85|3.65|3
Taboão da Serra|BR|-23.63|-46.79|3
Nazrēt|ET|8.55|39.27|3
Nāgercoil|IN|8.18|77.43|3
Lutsk|UA|50.76|25.34|3
Bergen|NO|60.39|5.32|2
Brăila|RO|45.27|27.97|3
Naz̧arābād|IR|35.95|50.61|3
Guangyuan|CN|32.44|105.82|3
Būkān|IR|36.52|46.21|3
Spokane|US|47.66|-117.43|3
Norwich|GB|52.63|1.30|3
Jacareí|BR|-23.31|-45.97|3
Chōfu|JP|35.66|139.55|3
Loa Janan|ID|-0.58|117.10|3
Rancagua|CL|-34.17|-70.74|3
Mokotów|PL|52.19|21.03|3
Nogales|MX|31.31|-110.94|3
Birmingham|US|33.52|-86.80|3
Bukit Mertajam|MY|5.36|100.47|3
Lipa City|PH|13.94|121.16|3
Marília|BR|-22.21|-49.95|3
Lübeck|DE|53.87|10.69|3
Sepang|MY|2.69|101.75|3
Cartagena|ES|37.61|-0.99|3
Esenyurt|TR|41.03|28.68|3
Modesto|US|37.64|-121.00|3
Kırıkkale|TR|39.85|33.51|3
Hailar|CN|49.20|119.70|3
Terrassa|ES|41.57|2.02|3
Abha|SA|18.22|42.51|3
Tarhuna|LY|32.44|13.63|3
Idkū|EG|31.31|30.30|3
Matsumoto|JP|36.23|137.97|3
Daliang|CN|22.84|113.25|3
Qui Nhon|VN|13.78|109.22|3
Des Moines|US|41.60|-93.61|3
Pāli|IN|25.77|73.32|3
Arroyo Naranjo|CU|23.04|-82.38|3
Bogra|BD|24.85|89.37|3
Kostanay|KZ|53.21|63.62|3
Antakya|TR|36.21|36.16|3
Rochester|US|43.15|-77.62|3
Chuncheon|KR|37.87|127.73|3
Vũng Tàu|VN|10.35|107.08|3
Eindhoven|NL|51.44|5.48|3
Pematangsiantar|ID|2.96|99.07|3
Kanggye|KP|40.97|126.59|3
Presidente Prudente|BR|-22.13|-51.39|3
Sanming|CN|26.25|117.62|3
Sohag|EG|26.56|31.69|3
Rennes|FR|48.11|-1.67|3
São Leopoldo|BR|-29.76|-51.15|3
Ijebu-Ode|NG|6.82|3.92|3
Yamunānagar|IN|30.13|77.28|3
Nakhon Ratchasima|TH|14.97|102.10|3
Toruń|PL|53.01|18.60|3
Oruro|BO|-17.98|-67.15|3
Kielce|PL|50.87|20.63|3
Rewa|IN|24.53|81.29|3
La Romana|DO|18.43|-68.97|3
Gaborone|BW|-24.65|25.91|1
Hangu|CN|39.25|117.79|3
Maryvale|US|33.50|-112.18|3
Tacoma|US|47.25|-122.44|3
Lobito|AO|-12.36|13.54|3
North Shore|NZ|-36.80|174.75|3
Ciputat|ID|-6.24|106.70|3
Sirjan|IR|29.45|55.68|3
Arlington|US|38.88|-77.10|3
San Pablo|PH|14.07|121.33|3
Jerez de la Frontera|ES|36.69|-6.14|3
Fontana|US|34.09|-117.44|3
Oxnard|US|34.20|-119.18|3
Ciampea|ID|-6.55|106.70|3
Kasukabe|JP|35.98|139.75|3
Oradea|RO|47.05|21.92|3
Annaba|DZ|36.90|7.77|3
Sabadell|ES|41.54|2.11|3
Móstoles|ES|40.32|-3.86|3
Toamasina|MG|-18.15|49.40|2
Dinājpur|BD|25.63|88.64|3
Buenavista|MX|19.61|-99.17|3
Itabuna|BR|-14.79|-39.28|3
Kishiwada|JP|34.47|135.37|3
Suzhou|CN|33.64|116.98|3
São Carlos|BR|-22.02|-47.89|3
Linz|AT|48.31|14.29|2
Alcalá de Henares|ES|40.48|-3.36|3
Gaoping|CN|30.78|106.10|3
Numazu|JP|35.10|138.87|3
Ivano-Frankivsk|UA|48.92|24.71|3
Moreno Valley|US|33.94|-117.23|3
Secunderabad|IN|17.50|78.54|3
Jōetsu|JP|37.15|138.24|3
Debrecen|HU|47.53|21.62|2
Bīdar|IN|17.91|77.52|3
Padova|IT|45.41|11.89|3
Las Tunas|CU|20.96|-76.95|3
Sa Dec|VN|10.29|105.76|3
Hortolândia|BR|-22.86|-47.22|3
Bayamón|PR|18.40|-66.16|2
Daqing|CN|46.58|125.00|3
Puerto Vallarta|MX|20.62|-105.23|3
Agartala|IN|23.84|91.28|3
Erfurt|DE|50.98|11.03|3
Monghyr|IN|25.37|86.47|3
Edéa|CM|3.80|10.13|3
Vasyl'evsky Ostrov|RU|59.94|30.25|3
Odawara|JP|35.26|139.16|3
Atsiaman|GH|5.70|-0.33|3
Osmaniye|TR|37.07|36.25|3
Burnaby|CA|49.27|-122.95|3
Bābol|IR|36.55|52.68|3
Burhānpur|IN|21.31|76.23|3
Tampere|FI|61.50|23.79|2
Tapachula|MX|14.90|-92.26|3
Yiyang|CN|28.59|112.33|3
Çorlu|TR|41.16|27.80|3
Harburg|DE|53.46|9.98|3
Linxia Chengguanzhen|CN|35.60|103.21|3
Barisāl|BD|22.70|90.37|3
Cileungsir|ID|-6.39|106.96|3
Nadiād|IN|22.69|72.86|3
Mossoró|BR|-5.19|-37.34|3
Pskov|RU|57.81|28.35|3
Fayetteville|US|35.05|-78.88|3
Yuncheng|CN|35.02|110.99|3
Al Khums|LY|32.65|14.26|3
Huntington Beach|US|33.66|-118.00|3
Favoriten|AT|48.16|16.38|3
Chiniot|PK|31.72|72.98|3
Itapevi|BR|-23.55|-46.93|3
Chāpra|IN|25.78|84.75|3
Rengasdengklok|ID|-6.16|107.30|3
Sete Lagoas|BR|-19.47|-44.25|3
La Pintana|CL|-33.58|-70.63|3
Yonkers|US|40.93|-73.90|3
Glendale|US|34.14|-118.26|3
Chiang Mai|TH|18.79|98.98|3
Petropavl|KZ|54.87|69.15|3
Cabimas|VE|10.40|-71.45|3
Dindigul|IN|10.37|77.98|3
Aurora|US|41.76|-88.32|3
Montgomery|US|32.37|-86.30|3
Columbus|US|32.46|-84.99|3
Nicosia|CY|35.18|33.36|1
Santo Domingo de los Colorados|EC|-0.25|-79.18|3
Jalālābād|AF|34.43|70.45|3
Ugep|NG|5.81|8.08|3
Yanbu|SA|24.09|38.06|3
Charleroi|BE|50.41|4.44|3
São José|BR|-28.21|-49.16|3
Ladner|CA|49.09|-123.08|3
New Cairo|EG|30.03|31.47|3
Sumedang|ID|-6.86|107.92|3
Petaẖ Tiqwa|IL|32.09|34.89|3
Panchkula|IN|30.69|76.85|3
Thika|KE|-1.03|37.07|3
Osh|KG|40.53|72.80|2
Oral|KZ|51.23|51.37|3
Az Zāwīyah|LY|32.76|12.73|3
Salé Al Jadida|MA|34.00|-6.74|3
Chakwama|NG|11.56|9.66|3
Pokhara|NP|28.27|83.97|2
Shahkot|PK|31.57|73.49|3
Severnyy|RU|55.94|37.55|3
Sīkar|IN|27.61|75.14|3
Tilburg|NL|51.56|5.09|3
Balakovo|RU|52.03|47.80|3
Armavir|RU|44.99|41.12|3
Kamoke|PK|31.98|74.22|3
Saidpur|BD|25.78|88.89|3
Āmol|IR|36.47|52.35|3
Bila Tserkva|UA|49.81|30.11|3
Dudley|GB|52.50|-2.08|3
Hagen|DE|51.36|7.47|3
Saskatoon|CA|52.13|-106.67|3
Gliwice|PL|50.30|18.68|3
Changji|CN|44.01|87.30|3
Malolos|PH|14.84|120.81|3
Amarillo|US|35.22|-101.83|3
Bulandshahr|IN|28.40|77.86|3
Capiatá|PY|-25.36|-57.45|3
Pamplona|ES|42.82|-1.64|3
Purnia|IN|25.78|87.47|3
Kaiyuan|CN|23.70|103.30|3
Rostock|DE|54.09|12.14|3
Sibu|MY|2.30|111.82|3
Arnavutköy|TR|41.18|28.74|3
Machala|EC|-3.26|-79.96|3
Little Rock|US|34.75|-92.29|3
Hospet|IN|15.27|76.39|3
Fuenlabrada|ES|40.28|-3.79|3
Mentougou|CN|39.94|116.09|3
Akron|US|41.08|-81.52|3
Talca|CL|-35.43|-71.66|3
Gurgaon|IN|28.46|77.03|3
Ciudad Madero|MX|22.27|-97.84|3
Shreveport|US|32.53|-93.75|3
Ðà Lạt|VN|11.95|108.44|3
Bīrjand|IR|32.87|59.22|3
San-Pédro|CI|4.75|-6.64|3
Vientiane|LA|17.97|102.60|1
Aberdeen|GB|57.14|-2.10|3
Kure|JP|34.23|132.57|3
İzmit|TR|40.76|29.93|3
Reims|FR|49.27|4.03|3
Laayoune|EH|27.14|-13.19|2
Palmas|BR|-10.17|-48.33|3
Parauapebas|BR|-6.07|-49.90|3
Icheon-si|KR|37.28|127.44|3
Townsville|AU|-19.27|146.81|3
Sambhal|IN|28.58|78.57|3
Americana|BR|-22.74|-47.33|3
Engel’s|RU|51.48|46.11|3
Gandhinagar|IN|23.22|72.68|3
Burgas|BG|42.51|27.47|3
Murwāra|IN|23.84|80.39|3
Nagaoka|JP|37.45|138.85|3
Guri-si|KR|37.60|127.14|3
Coro|VE|11.40|-69.67|3
Nishi-Tokyo-shi|JP|35.73|139.54|3
Xinhui|CN|22.46|113.05|3
Grand Rapids|US|42.96|-85.67|3
Kendari|ID|-3.98|122.52|3
Petrolina|BR|-9.40|-40.50|3
Yamoussoukro|CI|6.82|-5.28|1
Kassel|DE|51.32|9.50|3
Nāngloi Jāt|IN|28.68|77.07|3
Severodvinsk|RU|64.56|39.83|3
Mobile|US|30.69|-88.04|3
Portsmouth|GB|50.80|-1.09|3
Nnewi|NG|6.02|6.92|3
Parung|ID|-6.42|106.73|3
Divinópolis|BR|-20.14|-44.89|3
Başakşehir|TR|41.09|28.80|3
Ezhou|CN|30.40|114.83|3
Maracanaú|BR|-3.88|-38.63|3
Itami|JP|34.78|135.40|3
Nam Định|VN|20.43|106.18|3
Uji|JP|34.89|135.80|3
Machilīpatnam|IN|16.19|81.14|3
Hyesan|KP|41.40|128.18|3
Salt Lake City|US|40.76|-111.89|3
Bayamo|CU|20.37|-76.64|3
Katihar|IN|25.54|87.57|3
Tanjung Pinang|ID|0.92|104.46|3
Pār Naogaon|BD|24.80|88.95|3
Newcastle upon Tyne|GB|54.97|-1.61|3
Klaipėda|LT|55.71|21.14|2
Zabrze|PL|50.32|18.79|3
Bojnūrd|IR|37.47|57.33|3
Guatire|VE|10.47|-66.54|3
Humen|CN|22.82|113.67|3
Sidi Bel Abbès|DZ|35.19|-0.63|3
Hat Yai|TH|7.01|100.48|3
Haicheng|CN|40.85|122.75|3
Suzuka|JP|34.88|136.58|3
Zinder|NE|13.81|8.99|2
Curug|ID|-6.27|106.56|3
Barrancabermeja|CO|7.07|-73.85|3
Zlatoust|RU|55.17|59.65|3
Ormoc|PH|11.01|124.61|3
Bhiwāni|IN|28.79|76.14|3
Huntsville|US|34.73|-86.59|3
Zoucheng|CN|35.40|116.97|3
Cork|IE|51.90|-8.47|2
Al Fallūjah|IQ|33.35|43.79|3
Ise-Ekiti|NG|7.46|5.42|3
Vantaa|FI|60.29|25.04|3
Kōfu|JP|35.67|138.57|3
Paarl|ZA|-33.73|18.98|3
Tallahassee|US|30.44|-84.28|3
Saddiqabad|PK|28.31|70.13|3
Banī Suwayf|EG|29.07|31.10|3
Planaltina|BR|-15.62|-47.65|3
Sunrise Manor|US|36.21|-115.07|3
Syzran’|RU|53.16|48.47|3
Bytom|PL|50.35|18.93|3
Mwene-Ditu|CD|-7.01|23.45|3
Panalanoy|PH|11.25|125.01|3
Izumi|JP|34.48|135.43|3
Santarém|BR|-2.44|-54.71|3
Wanxian|CN|30.82|108.37|3
Kabwe|ZM|-14.45|28.45|3
Quelimane|MZ|-17.88|36.89|3
San Fernando del Valle de Catamarca|AR|-28.47|-65.79|3
Almería|ES|36.84|-2.46|3
Camaçari|BR|-12.70|-38.32|3
Labuan Bajo|ID|-8.50|119.89|3
Cibinong|ID|-6.48|106.85|3
Donghai|CN|22.95|115.64|3
Boyeros|CU|23.01|-82.40|3
Baiyin|CN|36.55|104.17|3
Mabalacat City|PH|15.22|120.57|3
Santa Bárbara d'Oeste|BR|-22.75|-47.41|3
Laizhou|CN|37.18|119.94|3
Kultali|IN|21.90|88.40|3
Praga Południe|PL|52.24|21.09|3
Rio Grande|BR|-32.03|-52.10|3
Grand Prairie|US|32.75|-97.00|3
Mohammedia|MA|33.69|-7.38|3
Sutton|GB|51.35|-0.20|3
Qo‘qon|UZ|40.53|70.94|3
Petropavlovsk-Kamchatsky|RU|53.04|158.65|3
Chilpancingo|MX|17.55|-99.51|3
Trieste|IT|45.65|13.78|3
Cachoeiro de Itapemirim|BR|-20.85|-41.11|3
Donaustadt|AT|48.23|16.46|3
Kikwit|CD|-5.04|18.82|3
Pinar del Río|CU|22.42|-83.70|3
Pagadian|PH|7.83|123.44|3
Pābna|BD|24.01|89.24|3
Cienfuegos|CU|22.15|-80.45|3
Beersheba|IL|31.25|34.79|3
Overland Park|US|38.98|-94.67|3
Raebareli|IN|26.23|81.23|3
Springs|ZA|-26.25|28.40|3
Shibīn al Kawm|EG|30.55|31.01|3
Hitachi|JP|36.60|140.65|3
Antsirabe|MG|-19.87|47.03|2
Zawiya|LY|32.75|12.73|3
Madiun|ID|-7.63|111.52|3
Haridwar|IN|29.95|78.16|3
Leganés|ES|40.33|-3.76|3
Ad-Damazin|SD|11.79|34.36|3
Arica|CL|-18.47|-70.30|3
Le Havre|FR|49.49|0.11|3
Swindon|GB|51.56|-1.78|3
Singrauli|IN|24.20|82.68|3
Richmond Hill|CA|43.87|-79.44|3
Donostia / San Sebastián|ES|43.31|-1.97|3
Hamm|DE|51.68|7.82|3
Knoxville|US|35.96|-83.92|3
Jamaame|SO|0.07|42.74|3
Poza Rica de Hidalgo|MX|20.53|-97.46|3
Moratuwa|LK|6.77|79.88|2
Kütahya|TR|39.42|29.98|3
Mainz|DE|49.98|8.28|3
Meycauayan|PH|14.74|120.96|3
Brescia|IT|45.54|10.21|3
Worcester|US|42.26|-71.80|3
Zaoyang|CN|32.13|112.75|3
Paltan|BD|23.74|90.41|3
Jūnāgadh|IN|21.52|70.46|3
Mutare|ZW|-18.97|32.67|3
Mbandaka|CD|0.05|18.26|3
Pemalang|ID|-6.89|109.38|3
Quanzhou|CN|24.91|118.59|3
San Luis|AR|-33.30|-66.34|3
Genève|CH|46.20|6.15|2
Tarlac City|PH|15.48|120.60|3
Būrewāla|PK|30.17|72.65|3
Brownsville|US|25.90|-97.50|3
Baishan|CN|41.94|126.42|3
Sūjāngarh|IN|27.70|74.47|3
Zaozhuang|CN|34.86|117.55|3
Kushiro|JP|42.98|144.37|3
Cergy-Pontoise|FR|49.04|2.08|3
Çorum|TR|40.55|34.95|3
Ellore|IN|16.71|81.10|3
Pātan|NP|27.68|85.31|2
Manta|EC|-0.96|-80.71|3
Lembang|ID|-6.81|107.62|3
Sants-Montjuïc|ES|41.37|2.15|3
Bhusāval|IN|21.04|75.79|3
Pak Kret|TH|13.91|100.50|3
Khandwa|IN|21.82|76.35|3
Santander|ES|43.46|-3.80|3
Liège|BE|50.63|5.57|3
Cúa|VE|10.16|-66.88|3
Sakura|JP|35.72|140.23|3
Kamensk-Ural’skiy|RU|56.42|61.93|3
Itaboraí|BR|-22.74|-42.86|3
Blida|DZ|36.47|2.83|3
Newport News|US|37.08|-76.47|3
Santa Clarita|US|34.39|-118.54|3
Biratnagar|NP|26.46|87.27|3
Carletonville|ZA|-26.36|27.40|3
Bahraigh|IN|27.57|81.59|3
Barrie|CA|44.40|-79.67|3
Monywa|MM|22.11|95.14|3
Richmond|CA|49.17|-123.14|3
Prato|IT|43.88|11.10|3
Probolinggo|ID|-7.75|113.22|3
Sirsa|IN|29.53|75.03|3
Guarenas|VE|10.47|-66.62|3
Anda|CN|46.40|125.31|3
Saarbrücken|DE|49.23|7.01|3
Shangqiu|CN|34.45|115.65|3
Wādī as Sīr|JO|31.95|35.82|3
Groningen|NL|53.22|6.57|3
Taranto|IT|40.46|17.25|3
Malacca|MY|2.20|102.24|3
Chandannagar|IN|22.86|88.37|3
Gangneung|KR|37.75|128.87|3
Baharampur|IN|24.10|88.25|3
Dodoma|TZ|-6.17|35.74|1
Crawley|GB|51.11|-0.18|3
Rio Claro|BR|-22.41|-47.56|3
Tāngāil|BD|24.25|89.92|3
Matadi|CD|-5.84|13.46|3
Castelló de la Plana|ES|39.99|-0.05|3
Nepean|CA|45.34|-75.72|3
Atyrau|KZ|47.12|51.88|3
Yasenevo|RU|55.61|37.52|3
Yangju|KR|37.83|127.06|3
Indaiatuba|BR|-23.09|-47.21|3
Surendranagar|IN|22.73|71.65|3
Varāmīn|IR|35.32|51.65|3
Dosquebradas|CO|4.84|-75.67|3
Passo Fundo|BR|-28.26|-52.41|3
Xianning|CN|29.84|114.32|3
Legaspi|PH|13.14|123.74|3
Korla|CN|41.76|86.15|3
Cotabato|PH|7.22|124.25|3
Podolsk|RU|55.42|37.55|3
Vizianagaram|IN|18.12|83.41|3
Providence|US|41.82|-71.41|3
Ila Orangun|NG|8.02|4.90|3
Qianjiang|CN|30.42|112.89|3
Chenzhou|CN|25.80|113.03|3
Burgos|ES|42.34|-3.70|3
Klerksdorp|ZA|-26.85|26.67|3
Si Racha|TH|13.17|100.93|3
Tiaret|DZ|35.37|1.32|3
Amadora|PT|38.75|-9.23|2
Ipswich|GB|52.06|1.16|3
Kamirenjaku|JP|35.69|139.55|3
Saki|NG|8.67|3.39|3
Chlef|DZ|36.17|1.33|3
Fort Lauderdale|US|26.12|-80.14|3
East Flatbush|US|40.65|-73.93|3
Anjō|JP|34.96|137.08|3
Spring Valley|US|36.11|-115.25|3
Kutaisi|GE|42.27|42.69|2
Ciudad Camilo Cienfuegos|CU|23.16|-82.33|3
Jingzhou|CN|30.35|112.19|3
Proddatūr|IN|14.75|78.55|3
Sittwe|MM|20.15|92.90|3
Ar Raqqah|SY|35.95|39.01|3
Meiktila|MM|20.88|95.86|3
Loum|CM|4.72|9.74|3
Vellore|IN|12.92|79.13|3
Hugli|IN|22.91|88.40|3
Alappuzha|IN|9.49|76.33|3
Santa Ana|SV|13.99|-89.56|2
Chattanooga|US|35.05|-85.31|3
Malāyer|IR|34.30|48.82|3
Bielsko-Biala|PL|49.82|19.05|3
Yuzhno-Sakhalinsk|RU|46.95|142.74|3
Almere Stad|NL|52.37|5.21|3
Split|HR|43.51|16.44|2
Saint-Étienne|FR|45.43|4.39|3
Amroha|IN|28.90|78.47|3
Regina|CA|50.45|-104.62|3
Zhenzhou|CN|32.28|119.17|3
Saint-Louis|SN|16.02|-16.49|3
Turku|FI|60.45|22.27|3
Tempe|US|33.41|-111.91|3
Xindi|CN|29.82|113.47|3
Oceanside|US|33.20|-117.38|3
Bella Vista|DO|18.46|-69.95|3
Tsukuba|JP|36.20|140.10|3
Sāveh|IR|35.02|50.36|3
Wigan|GB|53.54|-2.64|3
Garden Grove|US|33.77|-117.94|3
Khowy|IR|38.55|44.95|3
Mzuzu|MW|-11.47|34.02|2
Siverek|TR|37.76|39.32|3
Rancho Cucamonga|US|34.11|-117.59|3
Cape Coral|US|26.56|-81.95|3
Jiutai|CN|44.15|125.83|3
Hirosaki|JP|40.59|140.47|3
Santa Rosa|US|38.44|-122.71|3
Naga|PH|13.62|123.18|3
Cotia|BR|-23.60|-46.92|3
Tomakomai|JP|42.64|141.60|3
Tambaram|IN|12.92|80.13|3
Pamulang|ID|-6.34|106.74|3
Bo|SL|7.96|-11.74|2
Pathānkot|IN|32.27|75.65|3
Hadano|JP|35.37|139.22|3
Bozhou|CN|33.88|115.77|3
Cikupa|ID|-6.24|106.51|3
Bhind|IN|26.57|78.79|3
Puerto Cabello|VE|10.47|-68.01|3
Obihiro|JP|42.92|143.20|3
Ube|JP|33.94|131.25|3
Kramators’k|UA|48.72|37.56|3
Shimla|IN|31.10|77.17|3
Croydon|GB|51.38|-0.10|3
Myeik|MM|12.44|98.60|3
East New York|US|40.67|-73.88|3
Khān Yūnis|PS|31.34|34.31|2
Bata|GQ|1.86|9.77|2
Midrand|ZA|-25.99|28.13|3
Chicoloapan|MX|19.42|-98.90|3
Ongole|IN|15.50|80.04|3
Vancouver|US|45.64|-122.66|3
Gadag-Betageri|IN|15.42|75.62|3
Licheng|CN|23.30|113.82|3
Salatiga|ID|-7.33|110.49|3
Miskolc|HU|48.10|20.78|2
Isparta|TR|37.76|30.55|3
Weinan|CN|34.50|109.51|3
Kaolack|SN|14.15|-16.07|3
Walsall|GB|52.59|-1.98|3
Herne|DE|51.54|7.23|3
Lyublino|RU|55.68|37.76|3
Mansfield|GB|53.13|-1.20|3
Olsztyn|PL|53.78|20.49|3
Francisco Morato|BR|-23.28|-46.75|3
Hino|JP|35.67|139.40|3
Netanya|IL|32.33|34.86|3
Nanping|CN|26.64|118.17|3
Bida|NG|9.08|6.01|3
Sioux Falls|US|43.55|-96.70|3
Prizren|XK|42.21|20.74|2
Dongling|CN|41.81|123.58|3
Bacău|RO|46.57|26.91|3
Oxford|GB|51.75|-1.26|3
Phra Pradaeng|TH|13.66|100.53|3
Dagupan|PH|16.04|120.33|3
Peoria|US|33.58|-112.24|3
Ontario|US|34.06|-117.65|3
Navsāri|IN|20.94|72.92|3
Mülheim|DE|51.43|6.88|3
Kulim|MY|5.36|100.56|3
Puri|IN|19.80|85.82|3
Haldia|IN|22.06|88.11|3
Jackson|US|32.30|-90.18|3
Temirtau|KZ|50.05|72.96|3
Jacobabad|PK|28.28|68.44|3
Khammam|IN|17.25|80.14|3
Carolina|PR|18.38|-65.96|2
Uvira|CD|-3.40|29.14|3
Portoviejo|EC|-1.05|-80.45|3
Rāiganj|IN|25.61|88.12|3
Takaoka|JP|36.75|137.02|3
Ingrāj Bāzār|IN|25.00|88.15|3
Araçatuba|BR|-21.21|-50.43|3
Fuyang|CN|32.90|115.82|3
Kluang|MY|2.03|103.32|3
Albacete|ES|38.99|-1.86|3
Laiyang|CN|36.98|120.71|3
Jaunpur|IN|25.75|82.69|3
Ciudad del Carmen|MX|18.65|-91.83|3
Reggio Calabria|IT|38.11|15.66|3
Jaffna|LK|9.67|80.01|3
Arad|RO|46.18|21.32|3
Bahir Dar|ET|11.59|37.39|3
Baranovichi|BY|53.13|26.01|3
Chalco|MX|19.26|-98.90|3
Toulon|FR|43.12|5.93|3
Jabālyā|PS|31.53|34.48|3
Araraquara|BR|-21.79|-48.18|3
Bordj Bou Arreridj|DZ|36.07|4.76|3
Angers|FR|47.47|-0.55|3
Horta-Guinardó|ES|41.42|2.17|3
Pátra|GR|38.24|21.73|2
Alcorcón|ES|40.35|-3.82|3
Ech Chettia|DZ|36.20|1.26|3
Jamālpur|BD|24.92|89.95|3
Ferraz de Vasconcelos|BR|-23.54|-46.37|3
Chirchiq|UZ|41.47|69.58|3
Eloy Alfaro|EC|-2.18|-79.86|3
Jingmen|CN|31.03|112.20|3
Berezniki|RU|59.41|56.82|3
Awka|NG|6.21|7.07|3
Volgodonsk|RU|47.51|42.15|3
Khouribga|MA|32.88|-6.91|3
Breda|NL|51.59|4.78|3
Piteşti|RO|44.85|24.87|3
Hollywood|US|34.10|-118.33|3
Ijero-Ekiti|NG|7.82|5.07|3
Miass|RU|55.05|60.11|3
Berazategui|AR|-34.77|-58.21|3
Korhogo|CI|9.46|-5.63|3
Abakan|RU|53.72|91.43|3
Neukölln|DE|52.48|13.43|3
Fianarantsoa|MG|-21.45|47.09|3
Getafe|ES|40.31|-3.73|3
Plumbon|ID|-6.71|108.47|3
Banhā|EG|30.46|31.18|3
Novocherkassk|RU|47.42|40.09|3
Elk Grove|US|38.41|-121.37|3
Springfield|US|37.22|-93.30|3
Pembroke Pines|US|26.00|-80.22|3
Arapiraca|BR|-9.75|-36.66|3
Fuling|CN|29.71|107.40|3
Daşoguz|TM|41.84|59.97|2
Fatehpur|IN|25.93|80.81|3
Osnabrück|DE|52.27|8.05|3
Beni Mellal|MA|32.34|-6.35|3
Gāndhīdhām|IN|23.08|70.13|3
Nou Barris|ES|41.44|2.18|3
Ocumare del Tuy|VE|10.12|-66.78|3
Gaozhou|CN|21.94|110.85|3
Kamakura|JP|35.31|139.55|3
Ulanhot|CN|46.08|122.08|3
Khobar|SA|26.28|50.21|3
H̱olon|IL|32.01|34.78|3
Shanwei|CN|22.78|115.35|3
Oakville|CA|43.45|-79.68|3
Deer Valley|US|33.68|-112.13|3
Tuluá|CO|4.08|-76.20|3
Warrington|GB|53.39|-2.58|3
Bushehr|IR|28.97|50.84|3
Nandyāl|IN|15.48|78.48|3
Saga|JP|33.23|130.30|3
Esmeraldas|EC|0.96|-79.65|3
Muzaffargarh|PK|30.07|71.19|3
Jiaozhou|CN|36.28|120.00|3
Udupi|IN|13.33|74.75|3
Banjaran|ID|-7.05|107.59|3
Szeged|HU|46.25|20.15|3
Fendou|CN|45.21|130.90|3
Loni|IN|28.75|77.29|3
Serang|ID|-6.12|106.15|3
Lages|BR|-27.82|-50.33|3
Port Saint Lucie|US|27.29|-80.35|3
Salem|US|44.94|-123.04|3
Basel|CH|47.56|7.57|2
Sītāpur|IN|27.56|80.68|3
Zenica|BA|44.20|17.90|2
Burlington|CA|43.39|-79.84|3
Solingen|DE|51.17|7.08|3
Fergana|UZ|40.38|71.78|3
Kigoma|TZ|-4.88|29.63|3
Muridke|PK|31.80|74.26|3
Corona|US|33.88|-117.57|3
Shivpuri|IN|25.42|77.66|3
Ḩawallī|KW|29.33|48.03|2
Pilsen|CZ|49.75|13.38|3
Inisa|NG|7.85|4.33|3
Nazran’|RU|43.23|44.77|3
Sousse|TN|35.83|10.64|2
Bejaïa|DZ|36.76|5.08|3
Barra Mansa|BR|-22.54|-44.17|3
Nossa Senhora do Socorro|BR|-10.86|-37.13|3
Bhadrāvati|IN|13.85|75.71|3
Slough|GB|51.51|-0.60|3
Vinh|VN|18.67|105.69|3
Parakou|BJ|9.34|2.63|3
Piraeus|GR|37.94|23.65|3
Ādoni|IN|15.63|77.27|3
Bournemouth|GB|50.72|-1.88|3
Sidon|LB|33.56|35.37|3
Maradi|NE|13.50|7.10|2
Tsu|JP|34.73|136.52|3
Eugene|US|44.05|-123.09|3
Peterborough|GB|52.57|-0.25|3
Tongzhou|CN|39.90|116.66|3
Verāval|IN|20.91|70.37|3
Ludwigshafen am Rhein|DE|49.48|8.45|3
Şalālah|OM|17.02|54.09|2
Büyükçekmece|TR|41.02|28.59|3
Aydın|TR|37.85|27.84|3
Envigado|CO|6.18|-75.59|3
Geneina|SD|13.45|22.45|3
Anbu|CN|23.45|116.68|3
McKinney|US|33.20|-96.62|3
Sambalpur|IN|21.47|83.98|3
Floridsdorf|AT|48.25|16.40|3
Leverkusen|DE|51.03|6.98|3
Skikda|DZ|36.88|6.91|3
La Rioja|AR|-29.41|-66.85|3
Gadag|IN|15.43|75.63|3
Boma|CD|-5.85|13.05|3
Mahābād|IR|36.76|45.72|3
Jiutepec|MX|18.88|-99.18|3
Dourados|BR|-22.22|-54.81|3
Suleja|NG|9.18|7.18|3
Criciúma|BR|-28.68|-49.37|3
Kunduz|AF|36.73|68.86|3
San Miguel|SV|13.48|-88.18|3
Sapele|NG|5.89|5.68|3
Unnāo|IN|26.55|80.49|3
Hortaleza|ES|40.47|-3.64|3
Budaun|IN|28.04|79.13|3
Coquimbo|CL|-29.95|-71.34|3
Jīnd|IN|29.32|76.32|3
Đưc Trọng|VN|11.74|108.37|3
Fort Collins|US|40.59|-105.08|3
Madhyamgram|IN|22.69|88.45|3
Lancaster|US|34.70|-118.14|3
Rubtsovsk|RU|51.51|81.21|3
Sayama|JP|35.85|139.41|3
Sullana|PE|-4.90|-80.69|3
Malakal|SS|9.53|31.66|2
Phan Thiết|VN|10.93|108.10|3
La Gi|VN|10.66|107.77|3
Mytishchi|RU|55.91|37.73|3
Kawanishi|JP|34.82|135.42|3
Delegación Cuajimalpa de Morelos|MX|19.37|-99.29|3
Hebron|PS|31.53|35.09|3
Xiaogan|CN|30.93|113.92|3
Mejicanos|SV|13.72|-89.19|3
Jāmuria|IN|23.70|87.08|3
Salamanca|MX|20.57|-101.19|3
Chapecó|BR|-27.10|-52.62|3
Taunggyi|MM|20.79|97.04|3
Dhamār|YE|14.54|44.41|3
Puerto Montt|CL|-41.47|-72.94|3
Qapqal|CN|43.80|81.09|3
İskenderun|TR|36.59|36.17|3
Oyama|JP|36.30|139.80|3
Salavat|RU|53.38|55.91|3
Ziguinchor|SN|12.57|-16.27|3
Cary|US|35.79|-78.78|3
Skudai|MY|1.54|103.66|3
Ashikaga|JP|36.33|139.45|3
Bawshar|OM|23.58|58.40|3
Puthia|BD|24.37|88.83|3
Zhicheng|CN|30.30|111.50|3
Lawang|ID|-7.84|112.69|3
San Miguel del Padrón|CU|23.10|-82.33|3
Tarija|BO|-21.54|-64.73|3
Oldenburg|DE|53.14|8.21|3
Khoroshëvo-Mnevniki|RU|55.78|37.47|3
Bibirevo|RU|55.88|37.60|3
Osan|KR|37.15|127.07|3
Modena|IT|44.65|10.93|3
Nijmegen|NL|51.84|5.85|3
Jaigaon|IN|26.85|89.38|3
Pasuruan|ID|-7.65|112.91|3
Cuddalore|IN|11.76|79.77|3
Grenoble|FR|45.18|5.71|3
Sāmarrā’|IQ|34.20|43.89|3
Cambridge|GB|52.20|0.12|3
Rzeszów|PL|50.04|22.00|3
Tempe Junction|US|33.41|-111.94|3
Palmdale|US|34.58|-118.12|3
El Achir|DZ|36.06|4.63|3
Huzhou|CN|30.87|120.09|3
Barreiras|BR|-12.15|-44.99|3
Hayward|US|37.67|-122.08|3
Orai|IN|25.99|79.45|3
Long Xuyên|VN|10.39|105.44|3
Centro Habana|CU|23.14|-82.36|3
Hoshiārpur|IN|31.54|75.91|3
Doncaster|GB|53.52|-1.13|3
San Luis Río Colorado|MX|32.46|-114.77|3
San Cristóbal de las Casas|MX|16.73|-92.64|3
Gol’yanovo|RU|55.82|37.81|3
Melitopol|UA|46.85|35.37|3
Sobral|BR|-3.69|-40.35|3
Sunggal|ID|3.58|98.62|3
Admiralteisky|RU|59.91|30.28|3
Greater Sudbury|CA|46.49|-80.99|3
Ţalkhā|EG|31.05|31.38|3
San Miguel|AR|-34.54|-58.71|3
Salinas|US|36.68|-121.66|3
San Blas-Canillejas|ES|40.44|-3.62|3
Perbaungan|ID|3.57|98.96|3
Pallāvaram|IN|12.97|80.15|3
Ussuriysk|RU|43.80|131.95|3
Nanpiao|CN|41.10|120.75|3
Tiraspol|MD|46.84|29.63|2
Moshi|TZ|-3.35|37.33|3
Toledo|PH|10.38|123.64|3
Shikarpur|PK|27.96|68.64|3
Westonaria|ZA|-26.32|27.65|3
Matsue|JP|35.48|133.05|3
Hitachi-Naka|JP|36.40|140.53|3
Souk Ahras|DZ|36.29|7.95|3
Osogbo|NG|7.77|4.56|3
Sihanoukville|KH|10.61|103.53|2
Pécs|HU|46.07|18.23|3
Ruse|BG|43.85|25.95|3
Batu Pahat|MY|1.85|102.93|3
San Pablo de las Salinas|MX|19.67|-99.09|3
Lampang|TH|18.29|99.49|3
Nagareyama|JP|35.86|139.90|3
Fès al Bali|MA|34.07|-4.95|3
Katsuta|JP|36.38|140.53|3
Malabo|GQ|3.76|8.78|1
Kumagaya|JP|36.13|139.39|3
Tema|GH|5.67|-0.02|3
Yichun|CN|47.72|128.88|3
Itajaí|BR|-26.91|-48.66|3
Seogwipo|KR|33.25|126.56|3
Hanumāngarh|IN|29.58|74.33|3
Salamanca|ES|40.97|-5.66|3
Zemun|RS|44.85|20.40|3
Kisi|NG|9.08|3.85|3
Ilhéus|BR|-14.79|-39.04|3
Guyong|PH|14.84|120.98|3
Gyeongju|KR|35.84|129.21|3
Port Louis|MU|-20.16|57.50|1
Kanchipuram|IN|12.84|79.70|3
Lianghu|CN|29.99|120.90|3
Tetuán de las Victorias|ES|40.46|-3.70|3
Beipiao|CN|41.79|120.78|3
Guangshui|CN|31.62|114.00|3
Middelburg|ZA|-25.78|29.46|3
Mahajanga|MG|-15.72|46.32|3
Lyubertsy|RU|55.68|37.89|3
Butembo|CD|0.14|29.29|3
La Serena|CL|-29.90|-71.25|3
Leshan|CN|29.56|103.76|3
Gandajika|CD|-6.75|23.95|3
Frisco|US|33.15|-96.82|3
Zhaodong|CN|46.07|125.98|3
Bnei Brak|IL|32.08|34.83|3
Ambato|EC|-1.25|-78.62|3
Cuautla|MX|18.81|-98.94|3
Springfield|US|42.10|-72.59|3
Djelfa|DZ|34.67|3.26|3
Pasarkemis|ID|-6.17|106.53|3
Kovrov|RU|56.36|41.32|3
Viranşehir|TR|37.22|39.76|3
Tottori|JP|35.50|134.23|3
San Cristóbal|DO|18.42|-70.10|3
East Chattanooga|US|35.07|-85.25|3
Xinzhou|CN|38.41|112.73|3
Limassol|CY|34.68|33.04|2
Gondar|ET|12.60|37.47|3
Pasadena|US|29.69|-95.21|3
Alandur|IN|13.00|80.21|3
Livorno|IT|43.54|10.33|3
Río Cuarto|AR|-33.13|-64.35|3
York|GB|53.96|-1.08|3
Sanshui|CN|23.15|112.89|3
Guna|IN|24.65|77.31|3
Hafizabad|PK|32.07|73.69|3
Enschede|NL|52.22|6.90|3
Angra dos Reis|BR|-23.01|-44.32|3
Bahādurgarh|IN|28.69|76.94|3
Boshan|CN|36.48|117.83|3
Yangchun|CN|22.17|111.78|3
Bharūch|IN|21.69|72.98|3
Alexandria|US|38.80|-77.05|3
Salzburg|AT|47.80|13.04|3
Nova Friburgo|BR|-22.28|-42.53|3
Medinīpur|IN|22.42|87.32|3
Pomona|US|34.06|-117.75|3
Chincha Alta|PE|-13.41|-76.13|3
Cairns|AU|-16.92|145.77|3
Fyzābād|IN|26.78|82.15|3
Dinapore|IN|25.64|85.05|3
Linhai|CN|28.86|121.14|3
Dingzhou|CN|38.51|115.00|3
Rondonópolis|BR|-16.47|-54.64|3
As Samawah|IQ|31.33|45.29|3
Uşak|TR|38.67|29.41|3
Jizzax|UZ|40.12|67.83|3
Hamilton|NZ|-37.78|175.28|3
Ponce|PR|18.01|-66.62|3
Washington Heights|US|40.85|-73.94|3
Lakewood|US|39.70|-105.08|3
Weihai|CN|37.51|122.11|3
Baqubah|IQ|33.75|44.61|3
Neuss|DE|51.20|6.69|3
Chenghua|CN|23.46|116.77|3
Songnim|KP|38.75|125.64|3
Silchar|IN|24.83|92.80|3
Bānda|IN|25.48|80.33|3
Aksaray|TR|38.37|34.03|3
Cần Giuộc|VN|10.61|106.67|3
Balvanera|AR|-34.61|-58.40|3
Deyang|CN|31.13|104.38|3
Yichun|CN|27.83|114.40|3
Logroño|ES|42.47|-2.45|3
Ōta|JP|36.30|139.37|3
Longfeng|CN|46.53|125.10|3
Morena|IN|26.50|78.00|3
Strogino|RU|55.82|37.41|3
Bảo Lộc|VN|11.55|107.81|3
Sibiu|RO|45.80|24.15|3
Ciudad Benito Juárez|MX|25.65|-100.10|3
Sunnyvale|US|37.37|-122.04|3
Guacara|VE|10.23|-67.88|3
Abbotsford|CA|49.06|-122.25|3
Bintulu|MY|3.17|113.03|3
Itapecerica da Serra|BR|-23.72|-46.85|3
Escondido|US|33.12|-117.09|3
Kohat|PK|33.58|71.45|3
Tonk|IN|26.17|75.79|3
Kansas City|US|39.11|-94.63|3
Qingyuan|CN|23.70|113.03|3
Chetumal|MX|18.51|-88.30|3
Saqqez|IR|36.25|46.27|3
Benguela|AO|-12.58|13.41|3
Komaki|JP|35.28|136.92|3
El Tigre|VE|8.89|-64.25|3
Soreang|ID|-7.03|107.52|3
Guarapuava|BR|-25.39|-51.47|3
Gaomi|CN|36.38|119.75|3
Rāj-Nāndgaon|IN|21.10|81.03|3
Loudi|CN|27.73|111.99|3
La Laguna|ES|28.49|-16.32|3
Ōgaki|JP|35.35|136.62|3
Higashimurayama|JP|35.75|139.47|3
Serilingampalle|IN|17.49|78.30|3
Huangyan|CN|28.65|121.27|3
Battambang|KH|13.10|103.20|3
Chillán|CL|-36.61|-72.10|3
Virār|IN|19.46|72.81|3
Parnamirim|BR|-5.92|-35.26|3
Bago City|PH|10.53|122.83|3
Purwodadi|ID|-7.09|110.92|3
Piedras Negras|MX|28.70|-100.52|3
Kızıltepe|TR|37.19|40.58|3
Astoria|US|40.77|-73.93|3
Urganch|UZ|41.55|60.63|3
Balashikha|RU|55.81|37.96|3
Poole|GB|50.71|-1.98|3
Gloucester|GB|51.87|-2.24|3
Vryheid|ZA|-27.77|30.79|3
Mascara|DZ|35.40|0.14|3
Malkajgiri|IN|17.45|78.53|3
Gimcheon|KR|36.12|128.12|3
Tordher|PK|33.99|72.29|3
Zhulebino|RU|55.70|37.85|3
Dili|TL|-8.56|125.57|1
Shāntipur|IN|23.25|88.43|3
Playa del Carmen|MX|20.63|-87.08|3
Dijon|FR|47.32|5.02|3
Hollywood|US|26.01|-80.15|3
City Center|ES|40.42|-3.70|3
Metro|ID|-5.11|105.31|3
Burnley|GB|53.80|-2.23|3
Ōme|JP|35.78|139.24|3
Cagliari|IT|39.23|9.12|3
Borough Park|US|40.63|-74.00|3
Uppsala|SE|59.86|17.64|3
Clarksville|US|36.53|-87.36|3
Huddersfield|GB|53.65|-1.78|3
Kerch|UA|45.36|36.48|3
Prenzlauer Berg|DE|52.54|13.42|3
Marvdasht|IR|29.87|52.80|3
Dunhua|CN|43.37|128.24|3
Huelva|ES|37.27|-6.94|3
Arganzuela|ES|40.40|-3.70|3
Chingola|ZM|-12.53|27.88|3
Arar|SA|30.98|41.04|3
Yulin|CN|22.63|110.15|3
Torrance|US|33.84|-118.34|3
Valencia|US|34.44|-118.61|3
Gyumri|AM|40.79|43.85|2
Chizhou|CN|30.66|117.48|3
Moriguchi|JP|34.73|135.57|3
Badajoz|ES|38.88|-6.97|3
Rockford|US|42.27|-89.09|3
El Limón|VE|10.31|-67.63|3
Lubuklinggau|ID|-3.29|102.86|3
Nîmes|FR|43.83|4.36|3
Bārākpur|IN|22.77|88.36|3
Palangkaraya|ID|-2.21|113.92|3
Sujiatun|CN|41.66|123.34|3
Caxias|BR|-4.86|-43.36|3
Hạ Long|VN|20.95|107.07|3
Astanajapura|ID|-6.80|108.63|3
Jijel|DZ|36.82|5.76|3
East Hampton|US|37.04|-76.33|3
Telford|GB|52.68|-2.45|3
Honggang|CN|46.40|124.88|3
Huánuco|PE|-9.93|-76.24|3
Sarrià-Sant Gervasi|ES|41.40|2.14|3
Joliet|US|41.53|-88.08|3
Paterson|US|40.92|-74.17|3
Sant Andreu|ES|41.44|2.19|3
Dundee|GB|56.47|-2.97|3
Médéa|DZ|36.26|2.75|3
Salamanca|ES|40.43|-3.68|3
Kolomna|RU|55.08|38.78|3
Rafsanjān|IR|30.41|55.99|3
Ursynów|PL|52.15|21.05|3
Mestre|IT|45.49|12.25|3
As Sālimīyah|KW|29.33|48.08|2
Bridgeport|US|41.18|-73.19|3
Haarlem|NL|52.38|4.64|3
Khon Kaen|TH|16.45|102.83|3
El Jadid|MA|33.26|-8.51|3
Kreuzberg|DE|52.50|13.40|3
Kragujevac|RS|44.02|20.92|3
Aktau|KZ|43.65|51.17|3
Nilópolis|BR|-22.81|-43.41|3
Erode|IN|11.34|77.73|3
Trondheim|NO|63.43|10.40|2
Naperville|US|41.79|-88.15|3
Manama|BH|26.23|50.59|1
Buôn Ma Thuột|VN|12.67|108.04|3
Kalemie|CD|-5.95|29.19|3
Nakhodka|RU|42.81|132.87|3
Târgu-Mureş|RO|46.54|24.56|3
Gulu|UG|2.77|32.30|2
Aix-en-Provence|FR|43.53|5.45|3
Ambāla|IN|30.36|76.80|3
Cam Ranh|VN|11.92|109.16|3
Matanzas|CU|23.04|-81.58|3
Saint-Quentin-en-Yvelines|FR|48.77|2.02|3
Poços de Caldas|BR|-21.79|-46.56|3
Blackburn|GB|53.75|-2.48|3
Parma|IT|44.80|10.33|3
Ruda Śląska|PL|50.26|18.86|3
Afyonkarahisar|TR|38.76|30.54|3
Gweru|ZW|-19.45|29.82|3
Qujing|CN|25.48|103.78|3
Puerto Plata|DO|19.79|-70.69|3
Boise|US|43.61|-116.20|3
Hanzhong|CN|33.08|107.02|3
Chamberí|ES|40.43|-3.70|3
Odense|DK|55.40|10.39|2
Krishnanagar|IN|23.41|88.49|3
Xinji|CN|37.90|115.20|3
Marabá|BR|-5.38|-49.13|3
Orkney|ZA|-26.98|26.67|3
Saharsa|IN|25.87|86.60|3
Savannah|US|32.08|-81.10|3
Kampung Pasir Gudang Baru|MY|1.47|103.88|3
Cikampek|ID|-6.42|107.46|3
Yamaguchi|JP|34.18|131.47|3
Batāla|IN|31.81|75.20|3
Taishan|CN|22.25|112.78|3
Potsdam|DE|52.40|13.07|3
Tabora|TZ|-5.02|32.83|3
Concordia|AR|-31.39|-58.02|3
Spanish Town|JM|17.99|-76.96|2
Jhelum|PK|32.93|73.73|3
Brest|FR|48.39|-4.49|3
Khujand|TJ|40.28|69.62|2
Basildon|GB|51.57|0.46|3
Mesquite|US|32.77|-96.60|3
Sikasso|ML|11.32|-5.67|2
Sanya|CN|18.24|109.50|3
Acheng|CN|45.55|126.98|3
Lárisa|GR|39.64|22.42|3
León|NI|12.44|-86.88|2
Le Mans|FR|48.00|0.20|3
Kumba|CM|4.64|9.45|3
Elektrostal’|RU|55.79|38.45|3
Jinchang|CN|38.50|102.19|3
Meizhou|CN|24.29|116.12|3
Gorontalo|ID|0.54|123.06|3
Syracuse|US|43.05|-76.15|3
Goma|CD|-1.67|29.23|3
Maykop|RU|44.61|40.11|3
Teshi Old Town|GH|5.58|-0.11|3
Tizi Ouzou|DZ|36.71|4.05|3
Biryulëvo|RU|55.59|37.68|3
Orekhovo-Borisovo|RU|55.61|37.73|3
Wola|PL|52.24|20.99|3
Kafr ash Shaykh|EG|31.11|30.94|3
Barysaw|BY|54.23|28.50|3
Otaru|JP|43.19|141.00|3
Dumai|ID|1.67|101.44|3
Urayasu|JP|35.67|139.89|3
Acarigua|VE|9.55|-69.20|3
Saguenay|CA|48.42|-71.07|3
Marawi City|PH|8.00|124.28|3
Luziânia|BR|-16.25|-47.95|3
Stara Zagora|BG|42.43|25.64|3
Béchar|DZ|31.62|-2.22|3
Heidelberg|DE|49.41|8.69|3
Kenema|SL|7.88|-11.19|2
Cabo|BR|-8.28|-35.03|3
Amiens|FR|49.90|2.30|3
Calama|CL|-22.46|-68.92|3
Macaé|BR|-22.38|-41.78|3
Cape Coast|GH|5.11|-1.25|3
Novyye Kuz’minki|RU|55.70|37.75|3
Kuz’minki|RU|55.70|37.80|3
Bhīmavaram|IN|16.54|81.52|3
Pyatigorsk|RU|44.05|43.06|3
Middlesbrough|GB|54.58|-1.23|3
Rybnik|PL|50.10|18.54|3
Tanjungbalai|ID|2.97|99.80|3
Mallawī|EG|27.73|30.84|3
Metairie Terrace|US|29.98|-90.16|3
Tuzla|BA|44.54|18.67|3
Khanpur|PK|28.65|70.66|3
Nawābganj|BD|24.59|88.27|3
Pasadena|US|34.15|-118.14|3
Jinhua|CN|29.11|119.64|3
Paderborn|DE|51.72|8.75|3
Kimberley|ZA|-28.73|24.76|3
Ciego de Ávila|CU|21.84|-78.76|3
Chertanovo Yuzhnoye|RU|55.59|37.60|3
Jieshou|CN|33.26|115.36|3
Yuen Long Kau Hui|HK|22.45|114.03|3
Taza|MA|34.21|-4.01|3
eMbalenhle|ZA|-26.53|29.07|3
Myingyan|MM|21.46|95.39|3
Arnhem|NL|51.98|5.91|3
Zheleznodorozhnyy|RU|55.74|38.02|3
Zamora|MX|19.99|-102.28|3
Tours|FR|47.39|0.70|3
Petapa|GT|14.50|-90.56|3
Bālurghāt|IN|25.22|88.78|3
Ibirité|BR|-20.02|-44.06|3
Yonago|JP|35.43|133.33|3
Bolton|GB|53.58|-2.43|3
Lauro de Freitas|BR|-12.89|-38.33|3
Potosí|BO|-19.58|-65.75|3
Khuzdar|PK|27.81|66.61|3
Usera|ES|40.39|-3.70|3
Limoges|FR|45.83|1.25|3
Rijeka|HR|45.33|14.44|2
Paranaguá|BR|-25.52|-48.53|3
Ghazni|AF|33.55|68.42|3
Orange|US|33.79|-117.85|3
Īlām|IR|33.64|46.42|3
Gongzhuling|CN|43.50|124.82|3
Córdoba|MX|18.88|-96.93|3
Comodoro Rivadavia|AR|-45.86|-67.50|3
Kampung Sungai Ara|MY|5.33|100.27|3
Fullerton|US|33.87|-117.93|3
Killeen|US|31.12|-97.73|3
Norilsk|RU|69.35|88.20|3
Nigel|ZA|-26.43|28.48|3
Los Teques|VE|10.34|-67.04|3
Kaithal|IN|29.80|76.40|3
Dayton|US|39.76|-84.19|3
Al’met’yevsk|RU|54.90|52.32|3
Darmstadt|DE|49.87|8.65|3
Tirmiz|UZ|37.22|67.28|3
Tarragona|ES|41.12|1.25|3
McAllen|US|26.20|-98.23|3
Lakhīmpur|IN|27.95|80.78|3
Mpumalanga|ZA|-29.81|30.64|3
Zaanstad|NL|52.45|4.81|3
Hazāribāgh|IN|23.99|85.36|3
Kuwana|JP|35.05|136.67|3
Vidisha|IN|23.53|77.81|3
Ayacucho|PE|-13.16|-74.22|3
Coquitlam|CA|49.28|-122.78|3
Shanhaiguan|CN|40.00|119.75|3
Tutamandahostel|EC|-0.20|-78.50|3
Chamartín|ES|40.46|-3.68|3
Parepare|ID|-4.01|119.63|3
Peristéri|GR|38.02|23.69|3
Amersfoort|NL|52.16|5.39|3
Jeongeup|KR|35.60|126.92|3
Bellevue|US|47.61|-122.20|3
Korolev|RU|55.91|37.83|3
Dadu|PK|26.73|67.78|3
Gojra|PK|31.15|72.68|3
Sollentuna|SE|59.43|17.95|3
Haldwani|IN|29.22|79.53|3
Gbongan|NG|7.48|4.35|3
Siem Reap|KH|13.36|103.86|3
Man|CI|7.41|-7.55|3
Altay|CN|47.85|88.13|3
Hābra|IN|22.84|88.66|3
Kumbakonam|IN|10.96|79.39|3
Sidoarjo|ID|-7.45|112.72|3
Şabāḩ as Sālim|KW|29.26|48.06|3
Kariya|JP|34.98|136.98|3
Choloma|HN|15.61|-87.95|2
Stockport|GB|53.41|-2.16|3
Budapest XI. kerület|HU|47.48|19.04|3
Huadian|CN|42.96|126.75|3
Weru|ID|-6.71|108.50|3
Brighton|GB|50.83|-0.14|3
Kolpino|RU|59.75|30.59|3
Belgrano|AR|-34.56|-58.46|3
San Juan del Río|MX|20.39|-100.00|3
Sekondi-Takoradi|GH|4.93|-1.76|3
Porbandar|IN|21.64|69.61|3
Fuyu|CN|45.18|124.82|3
Clermont-Ferrand|FR|45.78|3.09|3
Chitradurga|IN|14.22|76.40|3
Metairie|US|29.98|-90.15|3
Chaohu|CN|31.60|117.87|3
Ejigbo|NG|7.90|4.31|3
Thānesar|IN|29.97|76.83|3
Tiruvannāmalai|IN|12.23|79.07|3
Anand|IN|22.55|72.96|3
Parnaíba|BR|-2.90|-41.78|3
Jacmel|HT|18.23|-72.54|3
Obuase|GH|6.20|-1.67|3
Itu|BR|-23.26|-47.30|3
Dikirnis|EG|31.09|31.59|3
Musashino|JP|35.71|139.56|3
Jieshi|CN|22.81|115.83|3
Castanhal|BR|-1.29|-47.93|3
Colima|MX|19.25|-103.73|3
Bhisho|ZA|-32.85|27.44|3
Negombo|LK|7.21|79.84|3
Saint-Denis|RE|-20.88|55.45|1
Irákleion|GR|35.33|25.14|3
Miramar|US|25.99|-80.23|3
Jiashan|CN|30.85|120.93|3
Hami|CN|42.83|93.51|3
Odintsovo|RU|55.68|37.28|3
Foggia|IT|41.46|15.55|3
Kānchrāpāra|IN|22.96|88.43|3
San Juan Sacatepéquez|GT|14.72|-90.64|3
Funtua|NG|11.52|7.31|3
Dawei|MM|14.08|98.19|3
Igboho|NG|8.84|3.76|3
Apeldoorn|NL|52.21|5.97|3
Shizuishan|CN|39.23|106.77|3
Baia Mare|RO|47.66|23.57|3
Kabankalan|PH|9.98|122.81|3
Podgorica|ME|42.44|19.26|1
Hampton|US|37.03|-76.35|3
São Caetano do Sul|BR|-23.62|-46.55|3
Van Nuys|US|34.19|-118.45|3
West Valley City|US|40.69|-112.00|3
Gejiu|CN|23.36|103.15|3
Mahbūbnagar|IN|16.74|77.99|3
Desē|ET|11.13|39.63|3
Lleida|ES|41.62|0.62|3
Dimāpur|IN|25.91|93.72|3
Tasek Glugor|MY|5.48|100.50|3
Osorno|CL|-40.57|-73.13|3
Jiagedaqi|CN|50.42|124.12|3
Queimados|BR|-22.72|-43.56|3
Kushtia|BD|23.90|89.12|3
Kindu|CD|-2.94|25.92|3
Baliuag|PH|14.95|120.90|3
West Bromwich|GB|52.52|-1.99|3
Cẩm Phả Mines|VN|21.02|107.30|3
Buguma|NG|4.74|6.86|3
Shiqiao|CN|22.95|113.36|3
Pyay|MM|18.82|95.22|3
Rabak|SD|13.18|32.74|3
Robertsonpet|IN|12.96|78.28|3
Tyre|LB|33.27|35.19|3
Moundou|TD|8.57|16.08|2
Cajamarca|PE|-7.16|-78.50|3
Hinthada|MM|17.65|95.46|3
Hanam|KR|37.54|127.21|3
Jayapura|ID|-2.53|140.72|3
Bielany|PL|52.29|20.94|3
Chhindwāra|IN|22.06|78.94|3
Mandya|IN|12.52|76.90|3
Cartago|CO|4.75|-75.91|3
Okap|HT|19.76|-72.20|3
Baturaja|ID|-4.13|104.17|3
El Oued|DZ|33.36|6.86|3
Zama|JP|35.49|139.39|3
Marbella|ES|36.52|-4.89|3
's-Hertogenbosch|NL|51.70|5.30|3
Rodriguez|PH|14.76|121.20|3
Ajdabiya|LY|30.76|20.23|3
Nevinnomyssk|RU|44.63|41.94|3
San Mateo|PH|14.70|121.12|3
Śródmieście|PL|52.23|21.02|3
León|ES|42.60|-5.57|3
Olathe|US|38.88|-94.82|3
Seto|JP|35.23|137.10|3
Ikirun|NG|7.91|4.67|3
Ciudad Acuña|MX|29.32|-100.95|3
Léogâne|HT|18.51|-72.63|3
Adiwerna|ID|-6.94|109.13|3
Grimsby|GB|53.57|-0.08|3
Abakaliki|NG|6.32|8.11|3
Warren|US|42.49|-83.01|3
Dali|CN|25.58|100.21|3
Bānkura|IN|23.23|87.07|3
İnegol|TR|40.08|29.51|3
Ebetsu|JP|43.11|141.55|3
Thái Nguyên|VN|21.59|105.85|3
Columbia|US|34.00|-81.03|3
Singaraja|ID|-8.11|115.09|3
Würzburg|DE|49.79|9.95|3
Randfontein|ZA|-26.18|27.70|3
Hājīpur|IN|25.69|85.21|3
Pervoural’sk|RU|56.91|59.94|3
Gondā City|IN|27.13|81.95|3
Milagro|EC|-2.13|-79.59|3
Marg‘ilon|UZ|40.47|71.72|3
Bhuj|IN|23.25|69.67|3
Thornton|US|39.87|-104.97|3
Hastings|GB|50.86|0.57|3
Valdivia|CL|-39.81|-73.25|3
Hindupur|IN|13.83|77.49|3
Reggio nell'Emilia|IT|44.70|10.63|3
Okrika|NG|4.74|7.08|3
Birgañj|NP|27.02|84.88|3
High Wycombe|GB|51.63|-0.75|3
Carrollton|US|32.95|-96.89|3
Talisay|PH|10.24|123.85|3
Hawassa|ET|7.06|38.48|3
Idfū|EG|24.98|32.88|3
Ibarra|EC|0.35|-78.12|3
Midland|US|32.00|-102.08|3
Puqi|CN|29.72|113.88|3
Tondabayashichō|JP|34.50|135.60|3
Fujieda|JP|34.87|138.27|3
Sandachō|JP|34.88|135.23|3
Shillong|IN|25.57|91.88|3
Mīāndoāb|IR|36.97|46.11|3
Kislovodsk|RU|43.91|42.72|3
Hoofddorp|NL|52.30|4.69|3
Nzérékoré|GN|7.76|-8.82|2
Pālghāt|IN|10.77|76.65|3
Reẖovot|IL|31.89|34.81|3
Ankang|CN|32.68|109.02|3
Charleston|US|32.78|-79.93|3
Innsbruck|AT|47.26|11.39|3
Blitar|ID|-8.10|112.17|3
Waco|US|31.55|-97.15|3
Cerro|CU|23.11|-82.39|3
Tlemcen|DZ|34.88|-1.31|3
Kakamigahara|JP|35.42|136.87|3
Quetzaltenango|GT|14.83|-91.52|3
Dimitrovgrad|RU|54.21|49.62|3
Zhalantun|CN|48.01|122.74|3
Pindamonhangaba|BR|-22.92|-45.46|3
Muricay|PH|7.83|123.48|3
Sterling Heights|US|42.58|-83.03|3
St. Catharines|CA|43.17|-79.24|3
Ōmuta|JP|33.03|130.45|3
Godhra|IN|22.78|73.61|3
Shahrud|IR|36.42|54.98|3
Dawukou|CN|39.04|106.40|3
Bulaon|PH|15.08|120.66|3
Punto Fijo|VE|11.69|-70.20|3
Abiko|JP|35.87|140.02|3
Kishangarh|IN|26.59|74.85|3
Kadoma|JP|34.74|135.57|3
Majie|CN|25.03|102.64|3
Martapura|ID|-3.41|114.86|3
Villeurbanne|FR|45.77|4.88|3
Gonbad-e Kāvūs|IR|37.25|55.17|3
Rānīganj|IN|23.62|87.13|3
Toowoomba|AU|-27.56|151.95|3
Hepo|CN|23.43|115.83|3
Iranshahr|IR|27.20|60.68|3
Denton|US|33.21|-97.13|3
Lashio|MM|22.94|97.75|3
Pīlibhīt|IN|28.63|79.80|3
Miyakonojō|JP|31.73|131.07|3
Novomoskovsk|RU|54.01|38.28|3
Buzău|RO|45.15|26.83|3
Sapucaia|BR|-29.83|-51.15|3
Matsubara|JP|34.57|135.55|3
Pinsk|BY|52.12|26.10|3
Beāwar|IN|26.10|74.32|3
Dazhou|CN|31.22|107.50|3
Al Bāb|SY|36.37|37.52|3
Shuangcheng|CN|45.35|126.28|3
Isesaki|JP|36.32|139.20|3
Abohar|IN|30.14|74.20|3
Dąbrowa Górnicza|PL|50.33|19.20|3
Šiauliai|LT|55.93|23.32|3
Moga|IN|30.81|75.17|3
Al Ajaylat|LY|32.76|12.38|3
Nikopol|UA|47.57|34.40|3
Petrogradka|RU|59.97|30.31|3
Cedar Rapids|US|42.01|-91.64|3
Dongyang|CN|29.27|120.23|3
Maicao|CO|11.38|-72.24|3
Florencia|CO|1.61|-75.61|3
Nablus|PS|32.22|35.25|3
New Haven|US|41.31|-72.93|3
Jiazi|CN|22.88|116.07|3
Girardot City|CO|4.30|-74.81|3
Roseville|US|38.75|-121.29|3
Quilpué|CL|-33.05|-71.44|3
Songjiang|CN|31.04|121.21|3
La Ceiba|HN|15.76|-86.78|3
Jaraguá do Sul|BR|-26.49|-49.07|3
Gainesville|US|29.65|-82.32|3
Sinnar|SD|13.57|33.57|3
Masaya|NI|11.97|-86.09|2
Visalia|US|36.33|-119.29|3
Relizane|DZ|35.74|0.56|3
Manzanillo|MX|19.12|-104.34|3
Sonārgaon|BD|23.65|90.62|3
Shangri-La|CN|27.83|99.71|3
Mostaganem|DZ|35.93|0.09|3
Zugló|HU|47.52|19.11|3
Sabhā|LY|27.04|14.43|3
Tychy|PL|50.14|18.97|3
Ramenki|RU|55.70|37.50|3
Syevyerodonets’k|UA|48.95|38.49|3
Dehri|IN|24.90|84.18|3
Wuda|CN|39.50|106.71|3
Kisaran|ID|2.98|99.62|3
Gyeongsan-si|KR|35.82|128.74|3
Baidoa|SO|3.11|43.65|3
Mandi Bahauddin|PK|32.59|73.49|3
Navoiy|UZ|40.08|65.38|3
Tokat|TR|40.31|36.55|3
Bimbo|CF|4.26|18.42|2
Deoria|IN|26.50|83.78|3
Daitōchō|JP|34.71|135.62|3
Coral Springs|US|26.27|-80.27|3
Sherbrooke|CA|45.40|-71.90|3
Ouargla|DZ|31.95|5.33|3
Acilia-Castel Fusano-Ostia Antica|IT|41.76|12.33|3
Thousand Oaks|US|34.17|-118.84|3
Andong|KR|36.57|128.72|3
Tete|MZ|-16.16|33.59|3
Copiapó|CL|-27.37|-70.33|3
Palopo|ID|-2.99|120.20|3
Nador|MA|35.17|-2.93|3
Bilbays|EG|30.42|31.56|3
Charallave|VE|10.24|-66.86|3
Shahr-e Kord|IR|32.33|50.86|3
Regensburg|DE|49.02|12.10|3
Mino|JP|34.83|135.47|3
Leiyang|CN|26.40|112.86|3
Darwin|AU|-12.46|130.84|3
Cadiz|PH|10.95|123.29|3
Zacatecas|MX|22.77|-102.58|3
Elizabeth|US|40.66|-74.21|3
Zyablikovo|RU|55.62|37.77|3
Bat Yam|IL|32.02|34.75|3
Sātkhira|BD|22.71|89.07|3
Palo Negro|VE|10.17|-67.54|3
Stamford|US|41.05|-73.54|3
Mogi Guaçu|BR|-22.37|-46.95|3
Arish|EG|31.13|33.80|3
Idlib|SY|35.93|36.63|3
Sīnah|IQ|36.81|43.04|3
Concord|US|37.98|-122.03|3
Kamyshin|RU|50.10|45.42|3
Oulu|FI|65.01|25.47|3
Hassan|IN|13.01|76.10|3
Novocheboksarsk|RU|56.11|47.48|3
Besançon|FR|47.25|6.02|3
Surprise|US|33.63|-112.33|3
El Eulma|DZ|36.15|5.69|3
Khardah|IN|22.72|88.38|3
Sakakah|SA|29.97|40.21|3
Jimma|ET|7.67|36.83|3
Al Manāqil|SD|14.25|32.99|3
Teluknaga|ID|-6.10|106.64|3
Győr|HU|47.68|17.64|3
Jirjā|EG|26.34|31.89|3
Manzanillo|CU|20.34|-77.12|3
Yavatmāl|IN|20.39|78.13|3
Hālīsahar|IN|22.93|88.42|3
Serpukhov|RU|54.92|37.41|3
Sirte|LY|31.21|16.59|3
Ramat Gan|IL|32.08|34.81|3
Asaka|JP|35.80|139.60|3
Panvel|IN|18.99|73.11|3
Orekhovo-Borisovo Severnoye|RU|55.62|37.68|3
Ivanovskoye|RU|55.77|37.83|3
Muar|MY|2.04|102.57|3
Divo|CI|5.84|-5.36|3
Ungaran|ID|-7.14|110.41|3
Alhambra|US|33.50|-112.13|3
Xuanzhou|CN|30.95|118.76|3
Titāgarh|IN|22.74|88.37|3
San Nicolás de los Arroyos|AR|-33.33|-60.21|3
Kusatsu|JP|35.02|135.97|3
Opole|PL|50.67|17.93|3
Lafayette|US|30.22|-92.02|3
Worcester|ZA|-33.65|19.45|3
Elbląg|PL|54.15|19.41|3
Saïda|DZ|34.83|0.15|3
Sirajganj|BD|24.46|89.71|3
Jequié|BR|-13.86|-40.09|3
Płock|PL|52.55|19.71|3
Wałbrzych|PL|50.77|16.28|3
Yevlakh|AZ|40.62|47.15|3
Wau|SS|7.70|27.99|3
Xai-Xai|MZ|-25.05|33.64|3
Södermalm|SE|59.31|18.08|3
Huaihua|CN|27.56|110.00|3
Amaigbo|NG|5.79|7.84|3
Topeka|US|39.05|-95.68|3
Lafia|NG|8.49|8.52|3
Jiangyou|CN|31.77|104.72|3
Tando Allahyar|PK|25.46|68.72|3
Surat Thani|TH|9.14|99.33|3
Isiro|CD|2.77|27.62|3
Sancti Spíritus|CU|21.93|-79.44|3
Cuddapah|IN|14.48|78.82|3
Bettiah|IN|26.80|84.50|3
Angren|UZ|41.02|70.14|3
Kent|US|47.38|-122.23|3
Pakokku|MM|21.33|95.08|3
Murom|RU|55.58|42.04|3
Daska Kalan|PK|32.32|74.35|3
Rangkasbitung|ID|-6.36|106.25|3
Hāthras|IN|27.60|78.05|3
Klaten|ID|-7.71|110.61|3
Khasavyurt|RU|43.25|46.59|3
Neftekamsk|RU|56.09|54.27|3
Villaverde|ES|40.35|-3.70|3
Simi Valley|US|34.27|-118.78|3
Xichang|CN|27.90|102.26|3
Cadiz|ES|36.53|-6.29|3
Pakpattan|PK|30.34|73.39|3
Danshui|CN|22.80|114.47|3
Bahawalnagar|PK|30.55|73.39|3
Bahawalnagar|PK|30.00|73.25|3
Ueda|JP|36.40|138.28|3
Sogamoso|CO|5.71|-72.93|3
East Los Angeles|US|34.02|-118.17|3
Lalitpur|IN|24.69|78.42|3
Edirne|TR|41.68|26.56|3
Jombang|ID|-7.55|112.23|3
Songea|TZ|-10.68|35.65|3
Kolār|IN|13.14|78.13|3
Lévis|CA|46.80|-71.18|3
Chinandega|NI|12.63|-87.13|3
Al Jadīd|LY|27.05|14.40|3
Lambaré|PY|-25.35|-57.61|3
Macheng|CN|31.18|115.02|3
Rafaḩ|PS|31.30|34.24|3
Ampang|MY|3.15|101.77|3
Itapetininga|BR|-23.59|-48.05|3
Patos de Minas|BR|-18.58|-46.52|3
Santa Clara|US|37.35|-121.96|3
Paseh|ID|-7.10|107.76|3
Murfreesboro|US|35.85|-86.39|3
Retiro|ES|40.41|-3.68|3
Sunset Park|US|40.65|-74.01|3
Pangkalpinang|ID|-2.13|106.11|3
Huicheng|CN|23.04|116.29|3
Gashua|NG|12.87|11.04|3
Les Cayes|HT|18.19|-73.75|3
Salerno|IT|40.68|14.79|3
Watford|GB|51.66|-0.40|3
Xiazhen|CN|34.80|117.11|3
Torbat-e Ḩeydarīyeh|IR|35.27|59.22|3
Tando Adam|PK|25.77|68.66|3
‘Ajlūn|JO|32.33|35.75|3
Sorong|ID|-0.88|131.26|3
Koronadal|PH|6.50|124.85|3
Derince|TR|40.76|29.81|3
Okinawa|JP|26.34|127.80|3
Los Ángeles|CL|-37.47|-72.35|3
Haimen|CN|23.19|116.61|3
Saint Peters|GB|51.37|1.42|3
Orsha|BY|54.51|30.42|3
Shahecheng|CN|36.94|114.51|3
Kelowna|CA|49.88|-119.49|3
Bragança Paulista|BR|-22.95|-46.54|3
Bohicon|BJ|7.18|2.07|3
Beppu|JP|33.28|131.50|3
Willemstad|CW|12.11|-68.93|1
Soran|IQ|36.65|44.54|3
Bălţi|MD|47.76|27.93|2
Tyoply Stan|RU|55.62|37.49|3
Mandsaur|IN|24.07|75.07|3
Padalarang|ID|-6.84|107.47|3
Suining|CN|30.51|105.57|3
Gondiā|IN|21.46|80.19|3
Huixquilucan|MX|19.36|-99.35|3
Semnan|IR|35.58|53.39|3
Sloviansk|UA|48.87|37.62|3
San Francisco de Macorís|DO|19.30|-70.25|3
Yushu|CN|44.80|126.53|3
Yuanlin|TW|23.96|120.58|3
Santa Tecla|SV|13.68|-89.28|3
Ciudad Valles|MX|22.00|-99.01|3
Guadalupe|MX|22.75|-102.52|3
Khairpur Mir’s|PK|27.53|68.76|3
Kashihara-shi|JP|34.51|135.79|3
Riobamba|EC|-1.67|-78.65|3
Kokshetau|KZ|53.28|69.40|3
Gorzów Wielkopolski|PL|52.74|15.23|3
Timon|BR|-5.09|-42.84|3
New Mirpur|PK|33.15|73.75|3
Agadez|NE|16.97|7.99|3
Targówek|PL|52.29|21.05|3
Koreatown|US|34.06|-118.30|3
Lecheng|CN|25.13|113.35|3
São José dos Pinhais|BR|-25.53|-49.21|3
Marand|IR|38.43|45.77|3
Rajapalaiyam|IN|9.45|77.55|3
Orléans|FR|47.90|1.90|3
Laiwu|CN|36.19|117.66|3
Rustenburg|ZA|-25.67|27.24|3
Hartford|US|41.76|-72.69|3
Rudnyy|KZ|52.97|63.12|3
Teresópolis|BR|-22.42|-42.98|3
Metz|FR|49.12|6.17|3
Jiupu|CN|41.07|122.95|3
Dārjiling|IN|27.03|88.27|3
Baoshan|CN|46.56|131.42|3
Salvaleón de Higüey|DO|18.62|-68.71|3
Polokwane|ZA|-23.90|29.47|3
Thaton|MM|16.92|97.37|3
Budapest III. kerület|HU|47.54|19.05|3
Potchefstroom|ZA|-26.72|27.10|3
Ciamis|ID|-7.33|108.35|3
Lumajang|ID|-8.13|113.22|3
Guelma|DZ|36.46|7.43|3
Hagonoy|PH|14.83|120.73|3
Mohali|IN|30.68|76.72|3
Uruguaiana|BR|-29.75|-57.09|3
Pālanpur|IN|24.17|72.44|3
Indramayu|ID|-6.33|108.32|3
Epworth|ZW|-17.89|31.15|3
Bordj el Kiffan|DZ|36.75|3.19|3
Gagnoa|CI|6.13|-5.95|3
Porto Seguro|BR|-16.45|-39.06|3
Luoyang|CN|23.16|114.27|3
Wolfsburg|DE|52.42|10.78|3
Niihama|JP|33.96|133.31|3
Minzhu|CN|43.72|127.33|3
Tsaritsyno|RU|55.63|37.65|3
Dos Hermanas|ES|37.28|-5.92|3
Pati|ID|-6.76|111.04|3
Dam Dam|IN|22.63|88.42|3
Alagoinhas|BR|-12.14|-38.42|3
Az Zubayr|IQ|30.39|47.70|3
Hardoī|IN|27.39|80.13|3
San Pedro Garza García|MX|25.66|-100.41|3
Huangzhou|CN|30.45|114.80|3
Sheepshead Bay|US|40.59|-73.94|3
Puruliya|IN|23.33|86.36|3
Ubon Ratchathani|TH|15.24|104.85|3
Kisarazu|JP|35.38|139.93|3
Virginia|ZA|-28.10|26.87|3
Brits|ZA|-25.63|27.78|3
Beylikdüzü|TR|40.98|28.64|3
Recklinghausen|DE|51.61|7.20|3
Palhoça|BR|-27.65|-48.67|3
Xiulin|CN|29.72|112.40|3
Zhoucun|CN|36.82|117.82|3
Jiayuguan|CN|39.81|98.29|3
Maastricht|NL|50.85|5.69|3
Amherst|US|42.98|-78.80|3
Mỹ Tho|VN|10.36|106.36|3
Tekirdağ|TR|40.98|27.51|3
Victorville|US|34.54|-117.29|3
Aalborg|DK|57.05|9.92|3
Barbacena|BR|-21.23|-43.77|3
Burton upon Trent|GB|52.81|-1.64|3
Chishtian|PK|29.80|72.86|3
Villa Canales|GT|14.48|-90.53|3
Dibrugarh|IN|27.48|94.91|3
Göttingen|DE|51.53|9.93|3
Durrës|AL|41.32|19.45|2
San Pedro Garza Garcia|MX|25.66|-100.40|3
Veshnyaki|RU|55.72|37.82|3
Presnenskiy|RU|55.75|37.55|3
Zābol|IR|31.03|61.49|3
Palwal|IN|28.14|77.33|3
Nobeoka|JP|32.58|131.67|3
Colchester|GB|51.89|0.90|3
Nalgonda|IN|17.05|79.27|3
Batumi|GE|41.64|41.63|2
Mataró|ES|41.54|2.44|3
Abilene|US|32.45|-99.73|3
Bhadreswar|IN|22.82|88.34|3
Bern|CH|46.95|7.45|1
Vejalpur|IN|22.69|73.56|3
Stavanger|NO|58.97|5.73|3
Payakumbuh|ID|-0.22|100.63|3
Alberton|ZA|-26.27|28.12|3
Fujinomiya|JP|35.22|138.62|3
Gràcia|ES|41.40|2.16|3
Chikmagalūr|IN|13.32|75.77|3
Ekibastuz|KZ|51.72|75.32|3
San Juan|PH|14.60|121.03|3
Noda|JP|35.95|139.87|3
Braga|PT|41.55|-8.42|3
Lianhe|CN|47.13|129.27|3
Raigarh|IN|21.90|83.40|3
Vallejo|US|38.10|-122.26|3
North Stamford|US|41.14|-73.54|3
Olmaliq|UZ|40.84|69.60|3
Musoma|TZ|-1.50|33.80|3
Cachoeirinha|BR|-29.95|-51.09|3
Yaizu|JP|34.87|138.32|3
Tobruk|LY|32.09|23.95|3
Zyuzino|RU|55.66|37.57|3
Berkeley|US|37.87|-122.27|3
Xilin Hot|CN|43.97|116.03|3
Guntakal Junction|IN|15.17|77.36|3
Fresnillo|MX|23.18|-102.87|3
Orizaba|MX|18.85|-97.10|3
Nakhon Si Thammarat|TH|8.43|99.97|3
Heilbronn|DE|49.14|9.22|3
Ingolstadt|DE|48.77|11.42|3
Toyokawa|JP|34.82|137.40|3
Fengcheng|CN|40.45|124.07|3
Mufulira|ZM|-12.55|28.24|3
Ulm|DE|48.40|9.99|3
Rawang|MY|3.32|101.58|3
Karaman|TR|37.18|33.22|3
Cambridge|CA|43.36|-80.31|3
Włocławek|PL|52.65|19.07|3
Norman|US|35.22|-97.44|3
Allentown|US|40.61|-75.49|3
Fernando de la Mora|PY|-25.34|-57.52|3
Perugia|IT|43.11|12.39|3
Gangāpur|IN|26.47|76.72|3
Zhaoyuan|CN|37.36|120.41|3
Bangil|ID|-7.60|112.82|3
Deoli|IN|28.50|77.23|3
Nabatîyé et Tahta|LB|33.38|35.48|3
Abbottabad|PK|34.15|73.21|3
Solntsevo|RU|55.64|37.38|3
Orekhovo-Zuyevo|RU|55.81|38.96|3
Gereida|SD|11.28|25.14|3
Evansville|US|37.97|-87.56|3
Bottrop|DE|51.52|6.93|3
Santa Rita|BR|-7.11|-34.98|3
Maxixe|MZ|-23.86|35.35|3
Charlottenburg|DE|52.52|13.28|3
Kairouan|TN|35.68|10.10|3
Jaranwala|PK|31.33|73.42|3
Santa Coloma de Gramenet|ES|41.45|2.21|3
Leiden|NL|52.16|4.49|3
Trois-Rivières|CA|46.35|-72.55|3
Bergedorf|DE|53.48|10.23|3
Monza|IT|45.58|9.27|3
Modakeke|NG|7.38|4.26|3
Silang|PH|14.22|120.97|3
Quevedo|EC|-1.03|-79.46|3
Nazilli|TR|37.92|28.32|3
Lira|UG|2.25|32.90|2
Toledo|BR|-24.71|-53.74|3
Pforzheim|DE|48.88|8.70|3
Dordrecht|NL|51.81|4.67|3
Jaú|BR|-22.30|-48.56|3
Offenbach|DE|50.10|8.77|3
Siwān|IN|26.22|84.36|3
Columbia|US|38.95|-92.33|3
Settat|MA|33.00|-7.62|3
Cagua|VE|10.19|-67.46|3
Odessa|US|31.85|-102.37|3
Mandimba|MZ|-14.35|35.65|3
Reykjavík|IS|64.14|-21.90|1
San Jose|PH|12.35|121.07|3
Damoh|IN|23.83|79.44|3
Shimotoda|JP|35.81|139.69|3
Lhasa|CN|29.65|91.10|3
Aïn Oussera|DZ|35.45|2.91|3
Kokubunji|JP|35.70|139.48|3
Pleven|BG|43.42|24.62|3
Rimini|IT|44.06|12.57|3
Miramar|MX|22.36|-97.90|3
Khlong Luang|TH|14.06|100.65|3
Ādilābād|IN|19.67|78.54|3
Fargo|US|46.88|-96.79|3
Iguala de la Independencia|MX|18.35|-99.54|3
Sepatan|ID|-6.12|106.58|3
Zielona Góra|PL|51.94|15.51|3
Cubatão|BR|-23.89|-46.43|3
Maseru|LS|-29.32|27.48|1
Srikakulam|IN|18.30|83.90|3
Berdyansk|UA|46.77|36.80|3
Malindi|KE|-3.22|40.12|3
Uppal Kalan|IN|17.41|78.56|3
Eastbourne|GB|50.77|0.28|3
Bandundu|CD|-3.32|17.38|3
Pita Kotte|LK|6.89|79.90|3
Torrejón de Ardoz|ES|40.46|-3.47|3
Beaumont|US|30.09|-94.10|3
Bama|NG|11.52|13.69|3
Ilobu|NG|7.84|4.49|3
Ciudad Delicias|MX|28.19|-105.47|3
Jetpur|IN|21.75|70.62|3
Puning|CN|23.31|116.17|3
Morbi|IN|22.82|70.84|3
Guadalajara de Buga|CO|3.90|-76.30|3
Troparëvo|RU|55.66|37.48|3
Nakhon Pathom|TH|13.82|100.04|3
Uzhgorod|UA|48.62|22.30|3
Pātan|IN|23.85|72.13|3
Friedrichshain|DE|52.52|13.45|3
Sokodé|TG|8.98|1.13|2
Tarnów|PL|50.01|20.99|3
Loja|EC|-3.99|-79.20|3
Exeter|GB|50.72|-3.53|3
Jalingo|NG|8.89|11.36|3
Västerås|SE|59.62|16.55|3
Gemena|CD|3.26|19.77|3
Achinsk|RU|56.27|90.50|3
Shunyi|CN|40.12|116.65|3
Rotherham|GB|53.43|-1.36|3
Ikoma|JP|34.68|135.70|3
Ciudad de Villa de Álvarez|MX|19.27|-103.74|3
Anaco|VE|9.43|-64.46|3
Tebingtinggi|ID|3.33|99.16|3
Tigwav|HT|18.43|-72.87|3
Tunja|CO|5.54|-73.37|3
Bremerhaven|DE|53.54|8.59|3
Punta Arenas|CL|-53.15|-70.91|3
Panevėžys|LT|55.73|24.35|3
Pyin Oo Lwin|MM|22.04|96.46|3
Independence|US|39.09|-94.42|3
Kedungwuni|ID|-6.97|109.65|3
Ishinomaki|JP|38.42|141.30|3
Longjing|CN|42.77|129.42|3
Khanna|IN|30.71|76.22|3
Calabozo|VE|8.92|-67.43|3
Remscheid|DE|51.18|7.19|3
Setúbal|PT|38.52|-8.89|3
Čačak|RS|43.89|20.35|3
Ann Arbor|US|42.28|-83.74|3
Nkongsamba|CM|4.95|9.94|3
Kindia|GN|10.06|-12.87|3
Qingzhou|CN|36.70|118.48|3
Botād|IN|22.17|71.67|3
Rishra|IN|22.72|88.35|3
Pinhais|BR|-25.44|-49.19|3
Khenchela|DZ|35.44|7.14|3
Hōfu|JP|34.05|131.57|3
Ordu|TR|40.98|37.89|3
Manp’o|KP|41.15|126.29|3
Lausanne|CH|46.52|6.63|3
El Monte|US|34.07|-118.03|3
Athens|US|33.96|-83.38|3
Brugge|BE|51.21|3.22|3
Simões Filho|BR|-12.78|-38.40|3
Azamgarh|IN|26.07|83.18|3
Pescara|IT|42.46|14.20|3
Ahmadpur East|PK|29.14|71.26|3
Varginha|BR|-21.55|-45.43|3
Springfield|US|39.80|-89.64|3
Taldykorgan|KZ|45.02|78.37|3
Jaén|ES|37.77|-3.79|3
Puno|PE|-15.84|-70.02|3
Moncloa-Aravaca|ES|40.44|-3.73|3
Cheltenham|GB|51.90|-2.08|3
Yelahanka|IN|13.10|77.60|3
Harlem|US|40.81|-73.95|3
Dasha|CN|23.11|113.44|3
Nyíregyháza|HU|47.96|21.72|3
Yakeshi|CN|49.28|120.73|3
Cherkessk|RU|44.22|42.06|3
Algeciras|ES|36.13|-5.45|3
Gudivāda|IN|16.44|81.00|3
Digos|PH|6.75|125.36|3
Handa|JP|34.88|136.93|3
Sinop|BR|-11.86|-55.50|3
Taganskiy|RU|55.73|37.67|3
Alchevs’k|UA|48.47|38.82|3
Round Rock|US|30.51|-97.68|3
Noginsk|RU|55.87|38.44|3
Schöneberg|DE|52.47|13.35|3
Wilmington|US|34.23|-77.94|3
Cavite City|PH|14.48|120.90|3
Pavlohrad|UA|48.53|35.87|3
East Harlem|US|40.79|-73.94|3
Binzhou|CN|37.37|118.02|3
Zoetermeer|NL|52.06|4.49|3
Sri Jayewardenepura Kotte|LK|6.88|79.91|3
Örebro|SE|59.27|15.21|3
Guelph|CA|43.55|-80.26|3
Yelets|RU|52.62|38.50|3
Parla|ES|40.24|-3.77|3
Batang|ID|-6.48|110.71|3
Novo-Peredelkino|RU|55.65|37.34|3
Baidyabāti|IN|22.78|88.33|3
Okigwe|NG|5.83|7.35|3
Lengshuijiang|CN|27.69|111.43|3
Tianfu|CN|37.26|122.05|3
Arvada|US|39.80|-105.09|3
East York|CA|43.69|-79.33|3
Toliara|MG|-23.35|43.67|3
Bizerte|TN|37.27|9.87|3
Provo|US|40.23|-111.66|3
Pouso Alegre|BR|-22.23|-45.94|3
Bastī|IN|26.79|82.72|3
Tuguegarao|PH|17.62|121.72|3
Peoria|US|40.69|-89.59|3
Lansing|US|42.73|-84.56|3
Wenchang|CN|19.62|110.75|3
Balkh|AF|36.76|66.90|3
Lincoln|GB|53.23|-0.54|3
Mingshui|CN|36.72|117.50|3
Botoşani|RO|47.75|26.67|3
Mary|TM|37.59|61.83|3
Sóc Trăng|VN|9.60|105.97|3
Dunedin|NZ|-45.87|170.50|3
Balasore|IN|21.49|86.93|3
Pamanukan|ID|-6.28|107.81|3
Eunápolis|BR|-16.38|-39.58|3
Pleiku|VN|13.98|108.00|3
Downey|US|33.94|-118.13|3
Kingston|CA|44.23|-76.48|3
Yuyao|CN|30.05|121.15|3
Bergamo|IT|45.70|9.67|3
Sawangan|ID|-6.40|106.77|3
Dharmavaram|IN|14.41|77.72|3
Siirt|TR|37.93|41.94|3
Erzincan|TR|39.74|39.49|3
Kankan|GN|10.39|-9.31|3
Cuauhtémoc|MX|28.41|-106.86|3
Villa Lugano|AR|-34.68|-58.47|3
Hotan|CN|37.11|79.94|3
Ochakovo-Matveyevskoye|RU|55.68|37.45|3
Laghouat|DZ|33.80|2.87|3
Botucatu|BR|-22.89|-48.45|3
Māler Kotla|IN|30.53|75.88|3
Navojoa|MX|27.07|-109.44|3
Offa|NG|8.15|4.72|3
Tobol’sk|RU|58.20|68.25|3
Wardha|IN|20.74|78.60|3
Pingshan|CN|22.99|114.71|3
Cuito|AO|-12.38|16.93|3
Songyuan|CN|45.13|124.83|3
Maba|CN|24.68|113.60|3
Jandira|BR|-23.53|-46.90|3
Dumaguete|PH|9.31|123.30|3
Budapest XIII. kerület|HU|47.53|19.08|3
Nippes|DE|50.97|6.95|3
Mishima|JP|35.12|138.92|3
Carlsbad|US|33.16|-117.35|3
Chorzów|PL|50.31|18.97|3
Luanshya|ZM|-13.14|28.42|3
Praia|CV|14.93|-23.51|1
Elmhurst|US|40.74|-73.88|3
Costa Mesa|US|33.64|-117.92|3
Jhunjhunūn|IN|28.13|75.40|3
Miami Gardens|US|25.94|-80.25|3
Kitami|JP|43.80|143.89|3
Westminster|US|39.84|-105.04|3
Heroica Guaymas|MX|27.92|-110.90|3
Chesterfield|GB|53.25|-1.42|3
North Peoria|US|40.72|-89.58|3
Clearwater|US|27.97|-82.80|3
Shchelkovo|RU|55.92|37.97|3
Fairfield|US|38.25|-122.04|3
Alanya|TR|36.54|32.00|3
Guanabacoa|CU|23.13|-82.30|3
Vihari|PK|30.04|72.36|3
Guangming|CN|45.33|122.78|3
Satara|IN|17.69|73.99|3
Rouen|FR|49.44|1.10|3
Haikou|CN|24.78|102.58|3
Chanduasi|IN|28.45|78.78|3
Nefteyugansk|RU|61.10|72.60|3
Reutlingen|DE|48.49|9.20|3
Bushwick|US|40.69|-73.92|3
Shaowu|CN|27.34|117.48|3
Mojokerto|ID|-7.47|112.43|3
Satu Mare|RO|47.80|22.86|3
Thanh Hóa|VN|19.80|105.77|3
Kaiyuan|CN|42.53|124.04|3
Kamalia|PK|30.73|72.65|3
Guanare|VE|9.04|-69.74|3
Gravesend|US|40.60|-73.97|3
Rochester|US|44.02|-92.47|3
Farīdpur|BD|23.61|89.84|3
Apopa|SV|13.81|-89.18|3
Mothīhāri|IN|26.65|84.92|3
Chās|IN|23.64|86.17|3
Mazyr|BY|52.05|29.25|3
Pudukkottai|IN|10.38|78.82|3
Elgin|US|42.04|-88.28|3
Carúpano|VE|10.67|-63.25|3
Rewāri|IN|28.20|76.62|3
Port Blair|IN|11.67|92.75|3
Minatitlán|MX|18.00|-94.56|3
Esuk Oron|NG|4.80|8.25|3
Fürth|DE|49.48|10.99|3
Beibei|CN|29.83|106.44|3
Temecula|US|33.49|-117.15|3
West Jordan|US|40.61|-111.94|3
Cà Mau|VN|9.18|105.15|3
Ribeirão Pires|BR|-23.71|-46.41|3
Douma|SY|33.57|36.40|3
Iringa|TZ|-7.77|35.70|3
Zwolle|NL|52.51|6.09|3
Novokuybyshevsk|RU|53.10|49.95|3
Qūchān|IR|37.11|58.51|3
Suriāpet|IN|17.14|79.62|3
Kandy|LK|7.29|80.63|3
Bangaon|IN|23.05|88.83|3
Inglewood|US|33.96|-118.35|3
Lysychans’k|UA|48.90|38.44|3
Conselheiro Lafaiete|BR|-20.66|-43.79|3
Chhatarpur|IN|24.92|79.59|3
Daugavpils|LV|55.88|26.53|2
Resende|BR|-22.47|-44.45|3
Chelmsford|GB|51.74|0.47|3
Masjed Soleymān|IR|31.94|49.30|3
Cileunyi|ID|-6.94|107.75|3
Ashoknagar Kalyangarh|IN|22.86|88.64|3
Magelang|ID|-7.47|110.22|3
Mulhouse|FR|47.75|7.33|3
Santa Rosa|AR|-36.62|-64.28|3
Beau Bassin-Rose Hill|MU|-20.23|57.47|2
Mbouda|CM|5.63|10.25|3
Araucária|BR|-25.59|-49.41|3
Achalpur|IN|21.26|77.51|3
Navadwīp|IN|23.41|88.37|3
Nsukka|NG|6.86|7.40|3
Nguru|NG|12.88|10.46|3
Dongtai|CN|32.85|120.31|3
Bārsi|IN|18.23|75.69|3
Atibaia|BR|-23.12|-46.55|3
Várzea Paulista|BR|-23.21|-46.83|3
Hikone|JP|35.25|136.25|3
Encheng|CN|22.19|112.30|3
Turhal|TR|40.39|36.08|3
Bandar-e Anzalī|IR|37.47|49.46|3
Richardson|US|32.95|-96.73|3
Hadejia|NG|12.45|10.04|3
Zhuji|CN|29.72|120.24|3
Perpignan|FR|42.70|2.90|3
Lowell|US|42.63|-71.32|3
East Independence|US|39.10|-94.36|3
Caen|FR|49.19|-0.36|3
Yenangyaung|MM|20.47|94.87|3
Gresham|US|45.50|-122.43|3
Antioch|US|38.00|-121.81|3
Manzini|SZ|-26.50|31.38|2
Delicias|ES|41.65|-0.91|3
Cambridge|US|42.38|-71.11|3
Sultānpur|IN|26.26|82.07|3
Tauranga|NZ|-37.69|176.17|3
High Point|US|35.96|-80.01|3
Billings|US|45.78|-108.50|3
Manchester|US|43.00|-71.45|3
Kiryū|JP|36.40|139.33|3
Kresek|ID|-6.13|106.38|3
Bender|MD|46.83|29.48|3
Nelspruit|ZA|-25.47|30.97|3
Citeureup|ID|-6.49|106.88|3
Garanhuns|BR|-8.88|-36.50|3
Gabès|TN|33.88|10.10|3
Qingnian|CN|36.84|115.71|3
Mendip|GB|51.24|-2.63|3
Kufa|IQ|32.05|44.44|3
Vacoas|MU|-20.30|57.48|2
Ressano Garcia|MZ|-25.44|32.00|3
Noyabrsk|RU|63.19|75.44|3
Zliten|LY|32.47|14.57|3
Mizhou|CN|35.99|119.40|3
Bataysk|RU|47.14|39.75|3
Linshui|CN|36.42|114.20|3
Hailun|CN|47.46|126.95|3
Ambur|IN|12.79|78.72|3
Kecskemét|HU|46.91|19.69|3
Seversk|RU|56.60|84.89|3
Lichinga|MZ|-13.31|35.24|3
Murrieta|US|33.55|-117.21|3
Centennial|US|39.58|-104.88|3
Shilong|CN|23.11|113.85|3
Richmond|US|37.94|-122.35|3
Kandi|BJ|11.13|2.94|3
Corona|US|40.75|-73.86|3
Araruama|BR|-22.87|-42.34|3
Tieli|CN|46.98|128.04|3
Catanduva|BR|-21.14|-48.97|3
Taitung City|TW|22.76|121.14|3
Dongxing|CN|45.36|130.79|3
Arzamas|RU|55.39|43.84|3
Phalaborwa|ZA|-23.94|31.14|3
Heihe|CN|50.24|127.49|3
Pueblo|US|38.25|-104.61|3
Zhaotong|CN|27.32|103.72|3
Hoshangābād|IN|22.75|77.73|3
Larache|MA|35.19|-6.16|3
Ijebu-Igbo|NG|6.97|4.00|3
Sergiyev Posad|RU|56.30|38.13|3
Tumbes|PE|-3.57|-80.45|3
Livingstone|ZM|-17.84|25.85|3
San Rafael|AR|-34.62|-68.33|3
Port-Gentil|GA|-0.72|8.78|2
Hulan|CN|45.98|126.60|3
Matagalpa|NI|12.93|-85.92|3
Komatsu|JP|36.40|136.45|3
Leninsk-Kuznetsky|RU|54.66|86.17|3
Zhongxiang|CN|31.17|112.58|3
Franco da Rocha|BR|-23.32|-46.73|3
Iwatsuki|JP|35.96|139.70|3
Pearland|US|29.56|-95.29|3
Dehui|CN|44.53|125.70|3
Waterbury|US|41.56|-73.05|3
Boulogne-Billancourt|FR|48.84|2.24|3
Kalisz|PL|51.76|18.09|3
Ksar El Kebir|MA|35.00|-5.90|3
Pemba|MZ|-12.97|40.52|3
Moncton|CA|46.09|-64.80|3
Sawāi Mādhopur|IN|26.02|76.34|3
Uromi|NG|6.70|6.33|3
Dharān|NP|26.81|87.28|3
Madanapalle|IN|13.55|78.50|3
Katumba|TZ|-9.23|33.62|3
West Covina|US|34.07|-117.94|3
Enterprise|US|36.03|-115.24|3
Bānsbāria|IN|22.95|88.40|3
Girón|CO|7.07|-73.17|3
Mopti|ML|14.48|-4.18|2
Baghlān|AF|36.13|68.71|3
Cuautitlán|MX|19.67|-99.18|3
Trincomalee|LK|8.58|81.23|3
Santiago|PH|16.69|121.55|3
Dagenham|GB|51.55|0.17|3
North Charleston|US|32.85|-79.97|3
Sohar|OM|24.35|56.71|3
Nehe|CN|48.48|124.83|3
Kyzyl|RU|51.71|94.45|3
Cabo Frio|BR|-22.89|-42.03|3
Oktyabr’skiy|RU|54.48|53.47|3
Tādepallegūdem|IN|16.81|81.53|3
Banyuwangi|ID|-8.23|114.36|3
Birnin Kebbi|NG|12.45|4.20|3
Pingliang|CN|35.54|106.69|3
Santa Cruz|PH|14.28|121.42|3
Rockingham|AU|-32.28|115.73|3
Everett|US|47.98|-122.20|3
An Nuhūd|SD|12.70|28.43|3
Atbara|SD|17.70|33.99|3
Jiangyin|CN|31.91|120.26|3
Bạc Liêu|VN|9.29|105.73|3
College Station|US|30.63|-96.33|3
Palm Bay|US|28.03|-80.59|3
Jalpāiguri|IN|26.52|88.73|3
Jalai Nur|CN|49.45|117.70|3
Tajimi|JP|35.32|137.13|3
Moers|DE|51.45|6.63|3
Pompano Beach|US|26.24|-80.12|3
Ourense|ES|42.34|-7.86|3
Ji Paraná|BR|-10.89|-61.95|3
Basingstoke|GB|51.26|-1.09|3
Bandırma|TR|40.35|27.98|3
Sacaba|BO|-17.40|-66.04|3
Maidstone|GB|51.27|0.52|3
Umm Qaşr|IQ|30.04|47.92|3
Butterworth|MY|5.40|100.36|3
Shaping|CN|22.77|112.96|3
Râmnicu Vâlcea|RO|45.10|24.37|3
Alcobendas|ES|40.55|-3.64|3
Araras|BR|-22.36|-47.38|3
Koszalin|PL|54.19|16.17|3
Poá|BR|-23.53|-46.34|3
Sherpur|BD|25.02|90.02|3
Obninsk|RU|55.10|36.61|3
Vitória de Santo Antão|BR|-8.12|-35.29|3
Shinyanga|TZ|-3.66|33.42|3
Boulder|US|40.01|-105.27|3
Umuarama|BR|-23.77|-53.33|3
Koblenz|DE|50.35|7.58|3
Siegen|DE|50.87|8.02|3
Bharatpur|NP|27.68|84.44|3
As Suwayq|OM|23.85|57.44|3
Norwalk|US|33.90|-118.08|3
Vicenza|IT|45.55|11.55|3
Reus|ES|41.16|1.11|3
Iida|JP|35.52|137.82|3
Ilebo|CD|-4.33|20.59|3
Apucarana|BR|-23.55|-51.46|3
Yên Vinh|VN|18.67|105.67|3
Mitrovicë|XK|42.88|20.87|2
Sutton Coldfield|GB|52.57|-1.82|3
Khemisset|MA|33.82|-6.07|3
Elista|RU|46.31|44.26|3
Taungoo|MM|18.94|96.43|3
Bedford|GB|52.13|-0.47|3
Ejido|VE|8.55|-71.24|3
Al Ḩawāmidīyah|EG|29.90|31.25|3
Catia La Mar|VE|10.61|-67.03|3
Lianran|CN|24.92|102.48|3
West Palm Beach|US|26.72|-80.05|3
Rayong|TH|12.68|101.26|3
Chittaurgarh|IN|24.89|74.62|3
Fukayachō|JP|36.20|139.28|3
Cherëmushki|RU|55.66|37.56|3
Coimbra|PT|40.21|-8.42|3
Broken Arrow|US|36.05|-95.79|3
Daly City|US|37.71|-122.46|3
Linköping|SE|58.41|15.62|3
Cikarang|ID|-6.26|107.15|3
Longjiang|CN|47.33|123.18|3
Hwado|KR|37.65|127.31|3
Buhe|CN|30.29|112.23|3
Pindiga|NG|9.98|10.95|3
Namur|BE|50.47|4.87|3
Gangāwati|IN|15.43|76.53|3
Yevpatoriya|UA|45.20|33.37|3
Novotroitsk|RU|51.20|58.33|3
Bergisch Gladbach|DE|50.99|7.13|3
Launceston|AU|-41.44|147.13|3
Santa Cruz do Sul|BR|-29.72|-52.43|3
Legnica|PL|51.21|16.16|3
Ashkelon|IL|31.67|34.57|3
Sydney|CA|46.14|-60.18|3
Derbent|RU|42.07|48.29|3
Xinghua|CN|32.94|119.83|3
Khurja|IN|28.25|77.86|3
Mati|PH|6.96|126.22|3
Guaratinguetá|BR|-22.82|-45.19|3
Arjawinangun|ID|-6.65|108.41|3
Suceava|RO|47.63|26.25|3
Aïn Beïda|DZ|35.80|7.39|3
Azare|NG|11.67|10.19|3
Nantou|TW|23.92|120.66|3
Anqiu|CN|36.43|119.19|3
Lahad Datu|MY|5.02|118.33|3
Ponnāni|IN|10.77|75.93|3
Tanza|PH|14.68|120.94|3
Mariara|VE|10.30|-67.72|3
Bhairab Bāzār|BD|24.05|90.98|3
Chengtangcun|CN|35.08|117.19|3
Baraki|DZ|36.67|3.10|3
Nancy|FR|48.68|6.18|3
Sandy Springs|US|33.92|-84.38|3
Burbank|US|34.18|-118.31|3
Queenstown|ZA|-31.90|26.88|3
Hòa Bình|VN|20.82|105.34|3
Green Bay|US|44.52|-88.02|3
Jizan|SA|16.89|42.55|3
Texcoco de Mora|MX|19.51|-98.88|3
Santa Maria|US|34.95|-120.44|3
Linhares|BR|-19.39|-40.07|3
Araguaína|BR|-7.19|-48.21|3
Barnāla|IN|30.37|75.55|3
Universal City|US|34.14|-118.35|3
Moratalaz|ES|40.41|-3.65|3
Daxing|CN|39.74|116.33|3
Parral|MX|26.93|-105.67|3
Bāneh|IR|36.00|45.89|3
Oldham|GB|53.54|-2.12|3
Douliu|TW|23.71|120.54|3
Jena|DE|50.93|11.59|3
Wichita Falls|US|33.91|-98.49|3
Gera|DE|50.88|12.08|3
Badlapur|IN|19.16|73.27|3
Ottakring|AT|48.22|16.30|3
Al Fāw|IQ|29.97|48.47|3
Depok|ID|-7.76|110.43|3
Mostar|BA|43.34|17.81|3
Lakeland|US|28.04|-81.95|3
Zhezqazghan|KZ|47.78|67.77|3
Honmachi|JP|32.50|130.60|3
Tandil|AR|-37.32|-59.13|3
Lo Prado|CL|-33.44|-70.73|3
Pulandian|CN|39.40|121.97|3
Helsingborg|SE|56.05|12.69|3
Kot Addu|PK|30.47|70.97|3
Bishoftu|ET|8.75|38.98|3
Kara|TG|9.55|1.19|2
Clovis|US|36.83|-119.70|3
Wuchuan|CN|21.46|110.77|3
Yenakiyeve|UA|48.23|38.21|3
Lewisville|US|33.05|-96.99|3
Abengourou|CI|6.73|-3.50|3
Iwakuni|JP|34.16|132.22|3
Soyībug|IN|34.08|74.71|3
Izmaylovo|RU|55.79|37.80|3
Kiselëvsk|RU|53.99|86.66|3
Kroonstad|ZA|-27.65|27.23|3
Jishu|CN|44.32|126.80|3
Enfield Town|GB|51.65|-0.08|3
Ed Damer|SD|17.60|33.97|3
Woking|GB|51.32|-0.56|3
Dolisie|CG|-4.20|12.67|2
Roorkee|IN|29.87|77.89|3
Bagaha|IN|27.10|84.09|3
Yuxi|CN|24.36|102.54|3
Marzahn|DE|52.55|13.57|3
Nkpor|NG|6.15|6.83|3
Hosūr|IN|12.74|77.83|3
Tyler|US|32.35|-95.30|3
Male|MV|4.18|73.51|1
El Cajon|US|32.79|-116.96|3
Gardez|AF|33.60|69.23|3
Zhanaozen|KZ|43.34|52.86|3
Bilqās|EG|31.21|31.36|3
San Mateo|US|37.56|-122.33|3
Chūru|IN|28.30|74.97|3
Nagda|IN|23.46|75.42|3
Brandon|US|27.94|-82.29|3
Prabumulih|ID|-3.43|104.23|3
Phitsanulok|TH|16.82|100.26|3
Isehara|JP|35.40|139.31|3
Queluz|PT|38.76|-9.25|3
Nishio|JP|34.87|137.05|3
Vĩnh Long|VN|10.25|105.97|3
Akademicheskoe|RU|60.01|30.39|3
Turgutlu|TR|38.50|27.70|3
Esmeraldas|BR|-19.76|-44.31|3
Escuintla|GT|14.30|-90.79|3
Velikiye Luki|RU|56.34|30.55|3
Kashipur|IN|29.21|78.96|3
Rialto|US|34.11|-117.37|3
Ghazīpur|IN|25.58|83.59|3
Begusarai|IN|25.42|86.13|3
Ikere-Ekiti|NG|7.50|5.23|3
Hildesheim|DE|52.15|9.95|3
Rantauprapat|ID|2.10|99.83|3
Bogorodskoye|RU|55.81|37.72|3
Oleksandriya|UA|48.67|33.12|3
Qurayyat|SA|31.33|37.34|3
Portmore|JM|17.95|-76.88|3
Palma Soriano|CU|20.21|-75.99|3
Pushkino|RU|56.02|37.87|3
Khushāb|PK|32.30|72.35|3
Lafiagi|NG|8.85|5.42|3
Belawan|ID|3.78|98.68|3
Roxas City|PH|11.59|122.75|3
Piatra Neamţ|RO|46.92|26.33|3
Erlangen|DE|49.59|11.01|3
Tepexpan|MX|19.61|-98.94|3
Davenport|US|41.52|-90.58|3
St Helens|GB|53.45|-2.73|3
Edison|US|40.52|-74.41|3
Lubango|AO|-14.92|13.49|3
Sarh|TD|9.14|18.39|2
Dhaulpur|IN|26.69|77.88|3
Wazirabad|PK|32.44|74.12|3
Curicó|CL|-34.98|-71.24|3
Concepción de La Vega|DO|19.22|-70.53|3
Shāhzādpur|BD|24.18|89.60|3
Tulancingo|MX|20.08|-98.36|3
Bemowo|PL|52.25|20.91|3
Ciutat Vella|ES|41.38|2.17|3
Hillsboro|US|45.52|-122.99|3
Drobeta-Turnu Severin|RO|44.63|22.65|3
Mormugao|IN|15.39|73.81|3
Qianzhou|CN|28.32|109.73|3
Artëm|RU|43.36|132.19|3
Birigui|BR|-21.29|-50.34|3
Ukhta|RU|63.57|53.68|3
Ferozepore|IN|30.93|74.61|3
Inazawa|JP|35.25|136.78|3
Laoag|PH|18.20|120.60|3
Şabrātah|LY|32.79|12.49|3
Disūq|EG|31.13|30.65|3
Shchukino|RU|55.80|37.45|3
Brateyevo|RU|55.64|37.76|3
Bethal|ZA|-26.46|29.47|3
Pulong Santa Cruz|PH|14.27|121.08|3
Singkawang|ID|0.91|108.98|3
Tuxtepec|MX|18.09|-96.13|3
Gondal|IN|21.96|70.80|3
Torrevieja|ES|37.98|-0.68|3
Ternate|ID|0.79|127.38|3
Milton|CA|43.52|-79.88|3
Bontang|ID|0.13|117.49|3
Delta|CA|49.14|-122.91|3
Pārsābād|IR|39.65|47.92|3
Worcester|GB|52.19|-2.22|3
Las Cruces|US|32.31|-106.78|3
‘Ibrī|OM|23.23|56.52|3
Dera Ismail Khan|PK|31.83|70.90|3
Salihorsk|BY|52.79|27.54|3
Székesfehérvár|HU|47.19|18.41|3
Assis|BR|-22.66|-50.41|3
Malambo|CO|10.86|-74.77|3
South Bend|US|41.68|-86.25|3
Kansk|RU|56.20|95.72|3
Argenteuil|FR|48.95|2.25|3
Simmering|AT|48.18|16.43|3
Mustafakemalpaşa|TR|40.04|28.41|3
Seoni|IN|22.09|79.55|3
Dartmouth|CA|44.67|-63.58|3
Maladzyechna|BY|54.32|26.85|3
Jagādhri|IN|30.17|77.30|3
Olomouc|CZ|49.60|17.25|3
Witten|DE|51.44|7.35|3
Miriālgūda|IN|16.87|79.56|3
Barretos|BR|-20.56|-48.57|3
Medina Estates|GH|5.67|-0.16|3
Chakwal|PK|32.93|72.85|3
Lower Hutt|NZ|-41.22|174.92|3
Colatina|BR|-19.54|-40.63|3
Gillingham|GB|51.39|0.55|3
Teófilo Otoni|BR|-17.86|-41.51|3
Tokuyama|JP|34.05|131.82|3
Tonghae|KR|37.54|129.11|3
Vanadzor|AM|40.80|44.49|2
Tartu|EE|58.38|26.73|2
Mokopane|ZA|-24.19|29.01|3
Salzgitter|DE|52.16|10.42|3
Udgīr|IN|18.39|77.12|3
Urdaneta|PH|15.98|120.57|3
Mezhdurechensk|RU|53.69|88.06|3
Guaíba|BR|-30.11|-51.33|3
Jolo|PH|6.05|121.00|3
Ryazanskiy|RU|55.73|37.77|3
Novyye Cherëmushki|RU|55.70|37.58|3
Qinzhou|CN|21.97|108.63|3
Guarapari|BR|-20.67|-40.50|3
Coronel Fabriciano|BR|-19.52|-42.63|3
Elbasan|AL|41.11|20.08|2
Vista|US|33.20|-117.24|3
Navapolatsk|BY|55.53|28.60|3
Greeley|US|40.42|-104.71|3
Davie|US|26.06|-80.23|3
Funchal|PT|32.67|-16.93|3
Oum el Bouaghi|DZ|35.88|7.11|3
Solikamsk|RU|59.63|56.77|3
El Progreso|HN|15.40|-87.80|3
Jamālpur|IN|25.31|86.49|3
Itaguaí|BR|-22.85|-43.78|3
Nandurbar|IN|21.37|74.24|3
Abū Kabīr|EG|30.73|31.67|3
Glazov|RU|58.14|52.66|3
Anyama|CI|5.49|-4.05|3
Kallithéa|GR|37.95|23.70|3
Narita|JP|35.78|140.32|3
Juan Díaz|PA|9.05|-79.45|2
Bendigo|AU|-36.76|144.28|3
Grogol|ID|-7.60|110.82|3
Izumisano|JP|34.42|135.32|3
Itārsi|IN|22.61|77.76|3
Chinatown|US|37.80|-122.41|3
Padangsidempuan|ID|1.38|99.27|3
Qalyūb|EG|30.18|31.21|3
Vasco da Gama|IN|15.40|73.82|3
San Angelo|US|31.46|-100.44|3
Sakata|JP|38.92|139.85|3
Kōnan|JP|35.33|136.87|3
Chikushino-shi|JP|33.50|130.52|3
Lianjiang|CN|21.65|110.28|3
Linxi|CN|39.71|118.45|3
Magangué|CO|9.24|-74.75|3
Tiébo|SN|14.63|-16.23|3
Ust’-Ilimsk|RU|58.00|102.66|3
Renton|US|47.48|-122.22|3
Zonguldak|TR|41.45|31.79|3
Kūhdasht|IR|33.53|47.61|3
Kalmunai|LK|7.41|81.83|3
Phagwāra|IN|31.22|75.77|3
Trier|DE|49.76|6.64|3
Punta Cana|DO|18.58|-68.40|3
Telde|ES|27.99|-15.42|3
Rio das Ostras|BR|-22.53|-41.95|3
Zhangye|CN|38.93|100.45|3
Kangding|CN|30.00|101.96|3
Alamar|CU|23.16|-82.28|3
M’Sila|DZ|35.71|4.54|3
Becontree|GB|51.55|0.13|3
Sumedang Utara|ID|-6.85|107.92|3
Jaffa|IL|32.05|34.75|3
Airoli|IN|19.15|73.00|3
P’yŏngsŏng|KP|39.25|125.87|3
Tagiura|LY|32.88|13.35|3
Colonia Lindavista|MX|19.49|-99.12|3
Subotica|RS|46.10|19.67|3
Tekstil’shchiki|RU|55.70|37.74|3
Kamianets-Podilskyi|UA|48.68|26.59|3
Salto|UY|-31.38|-57.97|2
Manbij|SY|36.53|37.95|3
Koutiala|ML|12.39|-5.46|3
Acharnés|GR|38.08|23.73|3
Saint-Paul|RE|-21.01|55.27|2
Burao|SO|9.52|45.53|3
Kwekwe|ZW|-18.93|29.81|3
Lahti|FI|60.98|25.66|3
Thimphu|BT|27.47|89.64|1
Bridgetown|BB|13.11|-59.62|1
Habboûch|LB|33.41|35.48|3
Dar‘ā|SY|32.62|36.10|3
Liberec|CZ|50.77|15.06|3
Ariana|TN|36.86|10.19|3
Meidling|AT|48.17|16.33|3
Jérémie|HT|18.65|-74.12|3
Mbarara|UG|-0.60|30.65|3
Al Muharraq|BH|26.26|50.61|2
Chinautla|GT|14.70|-90.50|3
Estelí|NI|13.09|-86.35|3
Sliven|BG|42.69|26.33|3
Jounieh|LB|33.98|35.62|3
Koforidua|GH|6.09|-0.26|3
Limpio|PY|-25.17|-57.49|3
Khōst|AF|33.34|69.92|3
České Budějovice|CZ|48.97|14.47|3
Mingelchaur|AZ|40.76|47.06|3
Hradec Králové|CZ|50.21|15.83|3
Maribor|SI|46.55|15.65|2
Aqaba|JO|29.53|35.01|3
Frederiksberg|DK|55.68|12.53|3
Dobrich|BG|43.57|27.83|3
Leskovac|RS|43.00|21.95|3
Prešov|SK|49.00|21.23|2
Nemby|PY|-25.39|-57.54|3
Gjakovë|XK|42.38|20.43|3
Ústí nad Labem|CZ|50.66|14.03|3
Cacém|PT|38.77|-9.30|3
Jönköping|SE|57.78|14.16|3
Janakpur|NP|26.73|85.93|3
Norrköping|SE|58.59|16.18|3
Kombolcha|ET|11.08|39.74|3
Galle|LK|6.05|80.21|3
Jinja|UG|0.44|33.20|3
Nouméa|NC|-22.27|166.45|1
Leuven|BE|50.88|4.70|3
Ségou|ML|13.43|-6.22|3
Dhangaḍhi̇̄|NP|28.70|80.59|3
Winterthur|CH|47.51|8.72|3
Butwāl|NP|27.70|83.45|3
Kalamariá|GR|40.58|22.95|3
Mons|BE|50.45|3.95|3
Kasama|ZM|-10.21|31.18|3
‘Amrān|YE|15.66|43.94|3
Drammen|NO|59.74|10.20|3
Klagenfurt am Wörthersee|AT|46.62|14.31|3
Harar|ET|9.31|42.12|3
Luimneach|IE|52.66|-8.62|2
Fort-de-France|MQ|14.60|-61.07|1
Francistown|BW|-21.17|27.51|2
Point Pedro|LK|9.82|80.23|3
Butare|RW|-2.60|29.74|2
Vlorë|AL|40.47|19.48|3
Granada|NI|11.93|-85.96|3
Níkaia|GR|37.97|23.65|3
Şaḩam|OM|24.17|56.89|3
Kuopio|FI|62.89|27.68|3
Pardubice|CZ|50.04|15.78|3
Montero|BO|-17.34|-63.25|3
Alaghsas|NE|17.02|8.02|3
Mahendranagar|NP|28.96|80.18|3
Pakse|LA|15.12|105.80|2
Shkodër|AL|42.07|19.51|3
Osijek|HR|45.55|18.69|3
Koidu|SL|8.64|-10.97|3
Balkanabat|TM|39.51|54.37|3
Makeni|SL|8.89|-12.04|3
Gitarama|RW|-2.07|29.76|2
Koudougou|BF|12.25|-2.36|2
Quillacollo|BO|-17.39|-66.28|3
Glyfáda|GR|37.86|23.76|3
Shumen|BG|43.27|26.92|3
Malanje|AO|-9.54|16.34|3
Saatlı|AZ|39.93|48.37|3
Gao|ML|16.27|-0.04|3
Lokossa|BJ|6.64|1.72|3
Caguas|PR|18.23|-66.05|3
Musanze|RW|-1.50|29.63|3
Bitola|MK|41.03|21.33|2
Al Farwānīyah|KW|29.28|47.96|3
Al Fujairah City|AE|25.12|56.34|3
Nitra|SK|48.31|18.08|3
Novi Pazar|RS|43.14|20.51|3
Žilina|SK|49.22|18.74|3
Chipata|ZM|-13.63|32.65|3
Khalifah A City|AE|24.43|54.60|3
Liepāja|LV|56.50|21.01|2
Jyväskylä|FI|62.24|25.72|3
Rukban|JO|33.31|38.70|3
Thakhèk|LA|17.41|104.83|2
Hetauda|NP|27.43|85.03|3
Trinidad|BO|-14.83|-64.90|3
Curepipe|MU|-20.32|57.53|3
Gisenyi|RW|-1.70|29.26|3
Ouidah|BJ|6.36|2.09|3
Antsiranana|MG|-12.32|49.29|3
Montego Bay|JM|18.47|-77.92|3
Kraljevo|RS|43.73|20.69|3
Yacuiba|BO|-22.02|-63.68|3
Havířov|CZ|49.78|18.44|3
Pernik|BG|42.60|23.03|3
Chimaltenango|GT|14.66|-90.82|3
Banská Bystrica|SK|48.74|19.15|3
Mādabā|JO|31.72|35.79|3
Reef Al Fujairah City|AE|25.14|56.25|3
Abomey|BJ|7.18|1.99|3
Kasserine|TN|35.17|8.84|3
David|PA|8.43|-82.43|3
Barkā’|OM|23.68|57.89|3
Sokhumi|GE|43.01|40.99|3
Guaynabo|PR|18.36|-66.11|3
Gafsa|TN|34.42|8.78|3
Quatre Bornes|MU|-20.26|57.48|3
Zomba|MW|-15.39|35.32|3
Natitingou|BJ|10.30|1.38|3
Atakpamé|TG|7.53|1.13|3
Bani Yas City|AE|24.31|54.63|3
Tahoua|NE|14.89|5.27|3
As Salţ|JO|32.04|35.73|3
Namibe|AO|-15.20|12.15|3
Yambol|BG|42.48|26.50|3
La Goulette|TN|36.82|10.31|3
Zrenjanin|RS|45.38|20.38|3
Chichicastenango|GT|14.94|-91.11|3
Erdenet|MN|49.03|104.08|2
Ar Rifā‘|BH|26.13|50.55|2
Huehuetenango|GT|15.32|-91.47|3
Rustaq|OM|23.39|57.42|3
Zarzis|TN|33.50|11.11|3
Kadoma|ZW|-18.33|29.92|3
Bwizibwera|UG|-0.59|30.63|3
Gueckedou|GN|8.57|-10.13|3
Paoy Paet|KH|13.66|102.56|3
Tambacounda|SN|13.77|-13.67|3
Kŭlob|TJ|37.91|69.78|2
Zlín|CZ|49.23|17.67|3
Deurne|BE|51.22|4.47|3
Mayagüez|PR|18.20|-67.14|3
Kayes|ML|14.45|-11.44|3
Zahlé|LB|33.85|35.90|3
Brikama|GM|13.27|-16.65|2
Aalst|BE|50.94|4.04|3
Mechelen|BE|51.03|4.48|3
Suva|FJ|-18.14|178.44|1
Coyah|GN|9.71|-13.38|3
Arraiján|PA|8.95|-79.66|3
Pori|FI|61.48|21.78|3
Luxembourg|LU|49.61|6.13|1
Saint-Pierre|RE|-21.34|55.48|2
Pančevo|RS|44.87|20.64|3
Colón|PA|9.35|-79.90|3
Mbale|UG|1.08|34.18|3
Masvingo|ZW|-20.06|30.83|3
Kumanovo|MK|42.13|21.71|2
Lae|PG|-6.72|147.00|2
Mbabane|SZ|-26.32|31.13|1
Palmerston North|NZ|-40.36|175.61|3
Savé|BJ|8.03|2.49|3
Maymana|AF|35.92|64.78|3
Ciudad Choluteca|HN|13.30|-87.19|3
Bayramaly|TM|37.62|62.17|3
Jalal-Abad|KG|40.93|73.00|2
Bihać|BA|44.82|15.87|3
Kampong Chhnang|KH|12.25|104.67|3
Kitale|KE|1.02|35.01|3
Pedro Juan Caballero|PY|-22.55|-55.73|3
Kpalimé|TG|6.90|0.63|3
Dakhla|EH|23.68|-15.96|2
Encarnación|PY|-27.33|-55.87|3
Ben Arous|TN|36.75|10.22|3
Ar Ramthā|JO|32.56|36.01|3
Keren|ER|15.78|38.45|2
Darhan|MN|49.49|105.92|2
Bosaso|SO|11.28|49.18|3
Abéché|TD|13.83|20.83|3
Mbaké|SN|14.79|-15.91|3
Prilep|MK|41.35|21.56|3
Al Buraymī|OM|24.25|55.79|3
Paysandú|UY|-32.32|-58.08|2
Zugdidi|GE|42.51|41.87|3
Qaraçuxur|AZ|40.40|49.97|3
Tetovo|MK|42.01|20.97|3
Fredrikstad|NO|59.22|10.93|3
Nouadhibou|MR|20.94|-17.04|2
Suva Reka|XK|42.36|20.82|3
Esbjerg|DK|55.47|8.45|3
Nizwá|OM|22.93|57.53|3
Mariano Roque Alonso|PY|-25.21|-57.53|3
Larnaca|CY|34.92|33.62|2
Delgado|SV|13.72|-89.17|3
Zadar|HR|44.12|15.23|3
Muyinga|BI|-2.85|30.34|2
Vila Nova de Gaia|PT|41.12|-8.61|3
Alytus|LT|54.40|24.04|3
Gaillimh|IE|53.27|-9.05|3
Antanifotsy|MG|-19.65|47.32|3
Mindelo|CV|16.89|-24.98|2
Byumba|RW|-1.58|30.07|3
Sankt Gallen|CH|47.42|9.37|3
Şirvan|AZ|39.94|48.93|3
Karakol|KG|42.49|78.39|3
Dainava (Kaunas)|LT|54.92|23.97|3
Le Tampon|RE|-21.28|55.52|3
Trnava|SK|48.38|17.59|3
Las Piedras|UY|-34.73|-56.22|3
Sayyān|YE|15.17|44.32|3
Las Cumbres|PA|9.09|-79.53|3
Türkmenbaşy|TM|40.02|52.96|3
Al Faḩāḩīl|KW|29.08|48.13|3
Stróvolos|CY|35.15|33.33|3
Garissa|KE|-0.45|39.65|3
Soio|AO|-6.13|12.37|3
Chaguanas|TT|10.52|-61.42|2
Tejen|TM|37.38|60.51|3
Mukono|UG|0.35|32.76|3
Kasese|UG|0.18|30.08|3
Louga|SN|15.62|-16.22|3
Mbaïki|CF|3.87|17.99|2
Narva|EE|59.38|28.19|2
Ambovombe|MG|-25.18|46.09|3
Bakıxanov|AZ|40.42|49.97|3
Kalulushi|ZM|-12.84|28.09|3
Savannakhet|LA|16.57|104.76|3
Algueirão|PT|38.80|-9.34|3
Loures|PT|38.83|-9.17|3
Cabinda|AO|-5.55|12.20|3
Rotorua|NZ|-38.14|176.25|3
Dār Kulayb|BH|26.07|50.50|3
Afgooye|SO|2.14|45.12|3
Masaka|UG|-0.33|31.73|3
Qŭrghonteppa|TJ|37.83|68.78|3
Itauguá|PY|-25.39|-57.35|3
Čair|MK|42.02|21.44|3
Nakhchivan|AZ|39.21|45.41|3
Rivera|UY|-30.91|-55.55|3
Bandar Seri Begawan|BN|4.89|114.94|1
Tallaght|IE|53.29|-6.37|3
Mazabuka|ZM|-15.86|27.75|3
Cyangugu|RW|-2.48|28.91|3
Kristiansand|NO|58.15|8.00|3
Zayed City|AE|23.65|53.71|3
Kakamega|KE|0.28|34.75|3
Molepolole|BW|-24.41|25.50|2
Limón|CR|9.99|-83.04|2
Les Abymes|GP|16.27|-61.51|2
Tokmok|KG|42.84|75.30|3
Sandnes|NO|58.85|5.74|3
Sheki|AZ|41.19|47.17|3
Lugano|CH|46.01|8.96|3
Entebbe|UG|0.06|32.48|3
Kara-Balta|KG|42.81|73.85|3
Umm Al Quwain City|AE|25.56|55.56|3
Njeru|UG|0.44|33.18|3
Bassar|TG|9.25|0.78|3
Berbérati|CF|4.26|15.79|3
Jelgava|LV|56.65|23.71|3
Kampong Cham|KH|11.99|105.46|3
Chinhoyi|ZW|-17.37|30.20|3
Eiguliai|LT|54.93|23.93|3
Hastings|NZ|-39.64|176.85|3
Cayenne|GF|4.93|-52.33|1
Pogradec|AL|40.90|20.65|3
Belize City|BZ|17.50|-88.20|2
La Chorrera|PA|8.88|-79.78|3
Gaalkacyo|SO|6.77|47.43|3
Ouahigouya|BF|13.58|-2.42|3
Fier-Çifçi|AL|40.72|19.57|3
Asker|NO|59.83|10.44|3
Slavonski Brod|HR|45.16|18.02|3
Banfora|BF|10.63|-4.77|3
Laascaanood|SO|8.48|47.36|3
Kuwait City|KW|29.37|47.98|1
Uíge|AO|-7.61|15.06|3
Patos|AL|40.68|19.62|3
Néma|MR|16.62|-7.26|2
Dayr al Balaḩ|PS|31.42|34.35|3
Ferizaj|XK|42.37|21.16|3
Sonsonate|SV|13.72|-89.72|3
Lappeenranta|FI|61.06|28.19|3
Pula|HR|44.87|13.85|3
Comayagua|HN|14.45|-87.64|3
Kayes|CG|-4.20|13.29|3
Labé|GN|11.32|-12.28|3
Horsens|DK|55.86|9.85|3
Glogovac|XK|42.63|20.89|3
Trenčín|SK|48.89|18.04|3
Korçë|AL|40.62|20.78|3
Kisela Voda|MK|41.95|21.50|3
Nikšić|ME|42.77|18.94|2
Rundu|NA|-17.93|19.77|2
Ar Rumaythīyah|KW|29.31|48.07|3
Veles|MK|41.72|21.78|3
Poprad|SK|49.06|20.30|3
Mafraq|JO|32.34|36.21|3
Marondera|ZW|-18.19|31.55|3
Luzern|CH|47.05|8.31|3
Mafeteng|LS|-29.82|27.24|2
Vaasa|FI|63.10|21.62|3
Bayt Lāhyā|PS|31.55|34.50|3
Kaga Bandoro|CF|6.99|19.19|3
Mon Repos|TT|10.28|-61.45|2
Honiara|SB|-9.43|159.95|1
Fier|AL|40.72|19.56|3
Kapenguria|KE|1.24|35.11|3
Ambilobe|MG|-13.20|49.05|3
Bungoma|KE|0.56|34.56|3
San Francisco|CR|9.99|-84.13|2
Randers|DK|56.46|10.04|3
Tsévié|TG|6.43|1.21|3
Maldonado|UY|-34.90|-54.95|3
Rîbniţa|MD|47.77|29.01|3
San Fernando|TT|10.28|-61.47|2
Kaédi|MR|16.15|-13.50|3
Kolding|DK|55.49|9.47|3
'Ali Sabieh|DJ|11.16|42.71|2
Jinotega|NI|13.09|-86.00|3
Ohrid|MK|41.12|20.80|3
Mamoudzou|YT|-12.78|45.23|1
Martin|SK|49.07|18.92|3
San Marcos|SV|13.66|-89.18|3
Zürich (Kreis 11)|CH|47.42|8.52|3
Trujillo Alto|PR|18.35|-66.01|3
Jūrmala|LV|56.97|23.77|3
Markala|ML|13.70|-6.07|3
Selebi-Phikwe|BW|-21.98|27.84|3
El Viejo|NI|12.66|-87.17|3
São Tomé|ST|0.34|6.73|1
Prievidza|SK|48.77|18.63|3
Nueva Guinea|NI|11.69|-84.46|3
Istaravshan|TJ|39.91|69.00|3
Madīnat Ḩamad|BH|26.12|50.51|3
Zabīd|YE|14.20|43.32|3
Lautoka|FJ|-17.62|177.45|2
Pursat|KH|12.54|103.92|3
Tromsø|NO|69.65|18.96|3
Sesvete|HR|45.83|16.12|3
Naryn|KG|41.43|75.99|3
Sarpsborg|NO|59.28|11.11|3
Ar Riqqah|KW|29.15|48.09|3
Ta Khmau|KH|11.48|104.95|3
Walvis Bay|NA|-22.96|14.51|2
Norton|ZW|-17.88|30.70|3
Gjilan|XK|42.46|21.47|3
Usulután|SV|13.35|-88.45|3
Sa'dah|YE|16.94|43.76|3
Tacuarembó|UY|-31.72|-55.98|3
Pedregal|PA|9.07|-79.43|3
Amparafaravola|MG|-17.59|48.22|3
Vejle|DK|55.71|9.54|3
Melo|UY|-32.37|-54.17|3
Gostivar|MK|41.80|20.91|3
Tocumen|PA|9.09|-79.38|3
Saint Croix|VI|17.73|-64.75|2
Skien|NO|59.21|9.61|3
Deçan|XK|42.54|20.29|3
Konibodom|TJ|40.29|70.43|3
Rustavi|GE|41.56|44.98|3
Ghazieh|LB|33.52|35.37|3
Tipitapa|NI|12.20|-86.10|3
Juigalpa|NI|12.11|-85.36|3
Maun|BW|-19.98|23.42|3
Dosso|NE|13.05|3.19|3
Hvidovre|DK|55.66|12.47|3
Arecibo|PR|18.47|-66.72|3
Port of Spain|TT|10.67|-61.52|1
Pajok|SS|3.87|32.48|3
Peć|XK|42.66|20.29|3
Rosso|MR|16.51|-15.81|3
Kolokani|ML|13.57|-8.03|3
Saint-André|RE|-20.96|55.65|3
Biel/Bienne|CH|47.14|7.25|3
Cojutepeque|SV|13.72|-88.93|3
Shtip|MK|41.75|22.20|3
Saipan|MP|15.21|145.75|1
Bājil|YE|15.06|43.29|3
Birni N Konni|NE|13.80|5.25|3
Kibuye|RW|-2.06|29.35|3
Puerto Cortez|HN|15.83|-87.93|3
Waterford|IE|52.26|-7.11|3
Saint-Louis|RE|-21.29|55.41|3
Leribe|LS|-28.87|28.05|2
Greve|DK|55.58|12.30|3
Marijampolė|LT|54.56|23.35|3
Aného|TG|6.23|1.59|3
Alajuela|CR|10.02|-84.21|3
Serowe|BW|-22.39|26.71|3
Luang Prabang|LA|19.89|102.14|3
Rwamagana|RW|-1.95|30.43|3
P’ot’i|GE|42.14|41.67|3
Mandeville|JM|18.04|-77.51|3
Kissidougou|GN|9.18|-10.10|3
Vitina|XK|42.32|21.36|3
Berat|AL|40.71|19.95|3
Karlovac|HR|45.49|15.55|3
Gori|GE|41.98|44.12|3
Vagharshapat|AM|40.17|44.29|3
Lucaya|BS|26.53|-78.67|2
Kibungo|RW|-2.16|30.54|3
Kohtla-Järve|EE|59.40|27.27|3
Zürich (Kreis 3)|CH|47.36|8.50|3
La Lima|HN|15.43|-87.92|3
Gbarnga|LR|7.00|-9.47|2
Vahdat|TJ|38.56|69.01|3
Strumica|MK|41.44|22.64|3
Liberia|CR|10.64|-85.44|3
Santiago de Veraguas|PA|8.10|-80.98|3
Dédougou|BF|12.46|-3.46|3
Tôlanaro|MG|-25.03|46.98|3
Tung Chung|HK|22.29|113.94|3
Dededo Village|GU|13.52|144.84|2
Danlí|HN|14.03|-86.58|3
May Pen|JM|17.96|-77.25|3
Kanye|BW|-24.97|25.33|3
Linden|GY|6.01|-58.31|2
Zvolen|SK|48.57|19.15|3
Mahalapye|BW|-23.10|26.81|3
Fria|GN|10.37|-13.58|3
Phumĭ Véal Srê|KH|10.98|104.78|3
Pärnu|EE|58.39|24.50|3
Ţūlkarm|PS|32.31|35.03|3
Siguiri|GN|11.42|-9.17|3
Mogoditshane|BW|-24.63|25.87|3
Qalqīlyah|PS|32.19|34.97|3
Siguatepeque|HN|14.60|-87.83|3
Macenta|GN|8.54|-9.47|3
Bakau|GM|13.48|-16.68|2
Franceville|GA|-1.63|13.58|2
Kati|ML|12.74|-8.07|3
Moroni|KM|-11.70|43.26|1
Ventspils|LV|57.39|21.56|3
Kasungu|MW|-13.03|33.48|3
Kelo|TD|9.31|15.81|3
Famagusta|CY|35.12|33.94|3
Mercedes|UY|-33.25|-58.03|3
Nadi|FJ|-17.80|177.42|2
Artigas|UY|-30.40|-56.47|3
Varaždin|HR|46.30|16.34|3
Lushnjë|AL|40.94|19.70|3
Yuta|PS|31.45|35.09|3
Bugojno|BA|44.06|17.45|3
Mazeikiai|LT|56.32|22.33|3
Stenjevec|HR|45.81|15.88|3
Gitega|BI|-3.43|29.92|1
Salwá|KW|29.30|48.08|3
Hrazdan|AM|40.50|44.77|3
Le Port|RE|-20.94|55.29|3
Šilainiai|LT|54.93|23.89|3
Apia|WS|-13.83|-171.77|1
Yei|SS|4.09|30.68|3
Yambio|SS|4.57|28.39|3
Uzgen|KG|40.77|73.30|3
Tarawa|KI|1.33|172.98|1
Kiffa|MR|16.62|-11.40|3
Arawa|PG|-6.23|155.57|2
Mangochi|MW|-14.48|35.26|3
Bozoum|CF|6.32|16.38|3
Balykchy|KG|42.46|76.19|3
Istok|XK|42.78|20.49|3
Fabijoniškės|LT|54.73|25.24|3
Paraíso|CR|9.84|-83.87|3
Abadan|TM|38.05|58.20|3
Kaya|BF|13.09|-1.08|3
Le Lamentin|MQ|14.61|-61.00|2
Al Manqaf|KW|29.10|48.13|3
Xam Nua|LA|20.42|104.05|3
Brčko|BA|44.87|18.81|3
Aweil|SS|8.76|27.39|3
Gogrial|SS|8.53|28.10|3
Ruyigi|BI|-3.48|30.25|3
Rēzekne|LV|56.51|27.34|3
Madīnat ‘Īsá|BH|26.17|50.55|3
Carnot|CF|4.94|15.88|3
Minas|UY|-34.38|-55.24|3
Zouerate|MR|22.74|-12.47|3
Dori|BF|14.04|-0.03|3
Sansanné-Mango|TG|10.36|0.47|3
Isfara|TJ|40.13|70.63|3
Yolöten|TM|37.30|62.36|3
Bijeljina|BA|44.76|19.21|3
Tenkodogo|BF|11.78|-0.37|3
Sitrah|BH|26.15|50.62|3
Réo|BF|12.32|-2.47|3
Celje|SI|46.23|15.26|2
Muang Phônsavan|LA|19.45|103.19|3
Šibenik|HR|43.73|15.89|3
Tursunzoda|TJ|38.51|68.23|3
Parque Lefevre|PA|9.02|-79.48|3
Mochudi|BW|-24.42|26.15|3
Swords|IE|53.46|-6.22|3
Kranj|SI|46.24|14.36|3
Houndé|BF|11.50|-3.52|3
San José de Mayo|UY|-34.34|-56.71|3
Ar Rābiyah|KW|29.30|47.93|3
Prijedor|BA|44.98|16.71|3
Koumra|TD|8.91|17.55|3
Paphos|CY|34.78|32.42|3
Port-Vila|VU|-17.74|168.31|1
Tessaoua|NE|13.76|7.99|3
Abovyan|AM|40.27|44.63|3
Puntarenas|CR|9.98|-84.84|3
Rio Claro|TT|10.31|-61.18|3
Pala|TD|9.36|14.90|3
Bougouni|ML|11.42|-7.48|3
Saint-Benoît|RE|-21.04|55.72|3
Talas|KG|42.52|72.24|3
Panjakent|TJ|39.50|67.61|3
New Amsterdam|GY|6.25|-57.52|2
Arima|TT|10.64|-61.28|3
San Isidro|CR|9.37|-83.70|3
Gowurdak|TM|37.81|66.05|3
Banjul|GM|13.45|-16.58|1
Curridabat|CR|9.91|-84.03|3
Cahul|MD|45.90|28.20|3
San Vicente|CR|9.96|-84.05|3
San Vicente de Moravia|CR|9.96|-84.05|3
Ungheni|MD|47.21|27.80|3
Sibut|CF|5.72|19.07|3
Karonga|MW|-9.93|33.93|3
Fajardo|PR|18.33|-65.65|3
Kakata|LR|6.53|-10.35|2
Fada N'gourma|BF|12.06|0.36|3
Nzega|RW|-2.48|29.56|3
Saint-Joseph|RE|-21.38|55.62|3
Juticalpa|HN|14.67|-86.22|3
Mount Hagen|PG|-5.86|144.23|3
Oshakati|NA|-17.79|15.70|3
Drogheda|IE|53.72|-6.35|3
Dundalk|IE|54.00|-6.42|3
Dapaong|TG|10.86|0.21|3
Atamyrat|TM|37.84|65.21|3
Kampong Speu|KH|11.45|104.52|3
Bensonville|LR|6.45|-10.61|3
Trebinje|BA|42.71|18.34|3
Kapan|AM|39.21|46.41|3
Gaya|NE|11.88|3.45|3
Monaco|MC|43.73|7.42|1
Harper|LR|4.38|-7.71|3
Bray|IE|53.20|-6.10|3
Bambari|CF|5.77|20.68|3
Timbuktu|ML|16.77|-3.01|3
Maputsoe|LS|-28.89|27.90|3
Rumbek|SS|6.81|29.68|3
Kyzyl-Kyya|KG|40.26|72.13|3
Dogondoutchi|NE|13.64|4.03|3
Jidd Ḩafş|BH|26.22|50.55|3
Kópavogur|IS|64.11|-21.91|2
Sainte-Marie|RE|-20.90|55.55|3
San José|CR|10.95|-85.14|3
Kuala Belait|BN|4.58|114.23|2
Travnik|BA|44.23|17.67|3
Baalbek|LB|34.01|36.22|3
Lobatse|BW|-25.22|25.68|3
Oyem|GA|1.60|11.58|3
Palapye|BW|-22.55|27.13|3
Baie-Mahault|GP|16.27|-61.59|2
Khovd|MN|48.01|91.64|3
Moanda|GA|-1.57|13.20|3
Seria|BN|4.61|114.32|2
Salima|MW|-13.78|34.46|3
Ts’khinvali|GE|42.23|43.97|3
Khorugh|TJ|37.49|71.55|3
Oranjestad|AW|12.52|-70.03|1
Farafenni|GM|13.57|-15.60|3
Faaa|PF|-17.55|-149.60|2
Levittown|PR|18.45|-66.18|3
Umm Şalāl Muḩammad|QA|25.42|51.41|2
George Town|KY|19.29|-81.37|1
Vega Baja|PR|18.44|-66.39|3
Piton Saint-Leu|RE|-21.22|55.32|3
Bria|CF|6.54|21.99|3
Am Timan|TD|11.03|20.28|3
Ararat|AM|39.83|44.71|3
Samtredia|GE|42.15|42.34|3
Le Gosier|GP|16.21|-61.49|2
Bouar|CF|5.93|15.60|3
Ölgii|MN|48.97|89.96|3
Mohale’s Hoek|LS|-30.15|27.48|3
Saint-Leu|RE|-21.17|55.29|3
Esch-sur-Alzette|LU|49.50|5.98|2
Popondetta|PG|-8.77|148.23|3
Ulaangom|MN|49.98|92.07|3
Saint Helier|JE|49.19|-2.10|1
Labasa|FJ|-16.43|179.36|3
Diffa|NE|13.32|12.61|3
Hovd|MN|44.67|102.17|3
Khashuri|GE|41.99|43.60|3
Bongor|TD|10.28|15.37|3
Mongo|TD|12.18|18.69|3
Senak’i|GE|42.27|42.07|3
Bazar-Korgon|KG|41.04|72.75|3
Murun-kuren|MN|49.63|100.16|3
Bossangoa|CF|6.49|17.46|3
Soroca|MD|48.16|28.28|3
Madang|PG|-5.22|145.79|3
Jēkabpils|LV|56.50|25.86|3
Valmiera|LV|57.54|25.43|3
Freeport|BS|26.53|-78.70|2
Hafnarfjörður|IS|64.07|-21.94|2
Bor|SS|6.21|31.56|3
Ogre|LV|56.82|24.61|3
Kyrenia|CY|35.34|33.32|3
Marabella|TT|10.31|-61.45|3
Voinjama|LR|8.42|-9.75|3
Gibraltar|GI|36.14|-5.35|1
Dún Laoghaire|IE|53.29|-6.14|3
Al Wakrah|QA|25.17|51.60|3
Papeete|PF|-17.54|-149.57|1
Matoury|GF|4.85|-52.32|2
Kokopo|PG|-4.34|152.27|3
Bayanhongor|MN|46.19|100.72|3
Mendi|PG|-6.15|143.66|3
Douglas|IM|54.15|-4.48|1
Old Harbour|JM|17.94|-77.11|3
Ishqoshim|TJ|36.72|71.61|3
Armavir|AM|40.15|44.04|3
Punaauia|PF|-17.63|-149.60|2
Buchanan|LR|5.88|-10.05|3
Zwedru|LR|6.07|-8.14|3
Tchamba|TG|9.03|1.42|3
Arvayheer|MN|46.26|102.78|3
Qacha’s Nek|LS|-30.12|28.69|3
Velenje|SI|46.36|15.11|3
Majuro|MH|7.09|171.38|1
Swakopmund|NA|-22.68|14.53|3
Katima Mulilo|NA|-17.50|24.27|3
Muang Xay|LA|20.69|101.98|3
Vangviang|LA|18.92|102.45|3
Koper|SI|45.55|13.73|3
Petit-Bourg|GP|16.19|-61.59|3
Orhei|MD|47.38|28.82|3
En Nâqoûra|LB|33.12|35.14|3
Nkhotakota|MW|-12.93|34.30|3
Ebebiyin|GQ|2.15|11.34|2
Lamin|GM|13.35|-16.43|3
New Yekepa|LR|7.58|-8.54|3
Mont-Dore|NC|-22.26|166.57|2
Navan|IE|53.65|-6.68|3
Kingstown|VC|13.16|-61.23|1
Doba|TD|8.65|16.85|3
Saint-Laurent-du-Maroni|GF|5.50|-54.03|2
Sühbaatar|MN|50.23|106.21|3
Saint John’s|AG|17.12|-61.84|1
Quthing|LS|-30.40|27.70|3
Grootfontein|NA|-19.57|18.12|3
Ati|TD|13.22|18.34|3
Kourou|GF|5.16|-52.64|3
Atar|MR|20.52|-13.05|3
Badou|TG|7.58|0.60|3
Owando|CG|-0.48|15.90|3
Ouésso|CG|1.61|16.05|3
Le Robert|MQ|14.68|-60.94|2
Step’anavan|AM|41.01|44.39|3
Moutsamoudou|KM|-12.17|44.40|2
Novo Mesto|SI|45.80|15.17|3
Triolet|MU|-20.06|57.55|3
Dubăsari|MD|47.27|29.17|3
Loandjili|CG|-4.76|11.86|3
Massawa|ER|15.61|39.47|2
Comrat|MD|46.29|28.66|3
Victoria|SC|-4.62|55.46|1
Edineţ|MD|48.17|27.30|3
Sainte-Anne|GP|16.23|-61.38|3
Madingou|CG|-4.15|13.55|3
Le Moule|GP|16.33|-61.35|3
Bafatá|GW|12.17|-14.66|2
Mouila|GA|-1.87|11.06|3
Liwonde|MW|-15.07|35.23|3
Lunsar|SL|8.68|-12.53|3
Nuku‘alofa|TO|-21.14|-175.20|1
Tadjourah|DJ|11.79|42.88|2
Tékane|MR|16.60|-15.35|3
Maliana|TL|-8.99|125.22|2
Pakxan|LA|18.39|103.66|3
Nsanje|MW|-16.92|35.26|3
Gavarr|AM|40.35|45.12|3
Birkirkara|MT|35.90|14.46|2
Sha Tin|HK|22.38|114.18|3
Suai|TL|-9.31|125.26|2
Ngozi|BI|-2.91|29.83|3
Tanki Leendert|AW|12.54|-70.02|2
Punākha|BT|27.59|89.88|2
Rehoboth|NA|-23.32|17.09|3
Port Loko|SL|8.77|-12.79|3
Assab|ER|13.01|42.74|3
Katutura|NA|-22.52|17.06|3
Otjiwarongo|NA|-20.46|16.65|3
Laventille|TT|10.65|-61.50|3
Goodlands|MU|-20.04|57.65|3
Rutana|BI|-3.93|29.99|3
Okahandja|NA|-21.98|16.92|3
Gamboma|CG|-1.88|15.86|3
Impfondo|CG|1.62|18.06|3
Rumphi|MW|-11.02|33.86|3
Lambaréné|GA|-0.70|10.24|3
Linstead|JM|18.14|-77.03|3
Artashat|AM|39.96|44.54|3
Yigo Village|GU|13.54|144.89|2
Andorra la Vella|AD|42.51|1.52|1
Sainte-Marie|MQ|14.78|-60.99|3
Viljandi|EE|58.36|25.59|3
Protaras|CY|35.01|34.06|3
Sainte-Rose|GP|16.33|-61.70|3
Torit|SS|4.41|32.57|3
Castries|LC|14.00|-61.01|1
Charlotte Amalie|VI|18.34|-64.93|1
Saynshand|MN|44.88|110.12|3
Capesterre-Belle-Eau|GP|16.04|-61.56|3
Waterloo|SL|8.34|-13.07|3
Bururi|BI|-3.95|29.62|3
Tamuning-Tumon-Harmon Village|GU|13.49|144.78|2
Tamuning|GU|13.49|144.78|3
Le François|MQ|14.62|-60.90|3
Makamba|BI|-4.13|29.80|3
Herceg Novi|ME|42.45|18.54|2
Pljevlja|ME|43.36|19.36|3
Kayanza|BI|-2.92|29.63|3
Tchibanga|GA|-2.93|10.98|3
Dumbéa|NC|-22.16|166.46|2
Tutong|BN|4.80|114.65|3
Sibiti|CG|-3.68|13.35|3
Point Fortin|TT|10.17|-61.68|3
Rémire-Montjoly|GF|4.92|-52.27|3
Likisá|TL|-8.59|125.34|3
Al Khawr|QA|25.68|51.51|3
Kimbe|PG|-5.55|150.14|3
Tsirang|BT|27.02|90.12|2
Half Way Tree|JM|18.01|-76.80|3
Goroka|PG|-6.08|145.39|3
Sélibaby|MR|15.16|-12.18|3
Tukums|LV|56.97|23.16|3
Pointe-à-Pitre|GP|16.24|-61.54|3
Mossendjo|CG|-2.95|12.70|3
Qormi|MT|35.88|14.47|2
Wewak|PG|-3.55|143.63|3
Lelydorp|SR|5.70|-55.23|2
Cēsis|LV|57.31|25.27|3
Ptuj|SI|46.42|15.87|3
Koungou|YT|-12.73|45.20|2
Muramvya|BI|-3.27|29.61|3
Dudelange|LU|49.48|6.09|2
Budva|ME|42.29|18.84|3
Kingstown Park|VC|13.16|-61.23|2
Kabala|SL|9.59|-11.55|3
Mosta|MT|35.91|14.43|2
Mendefera|ER|14.89|38.82|3
Obock|DJ|11.97|43.29|3
Tunapuna|TT|10.65|-61.39|3
Bar|ME|42.09|19.10|3
Centre de Flacq|MU|-20.19|57.71|3
Akureyri|IS|65.68|-18.09|3
Bel Air Rivière Sèche|MU|-20.26|57.75|3
Ducos|MQ|14.58|-60.97|3
Aileu|TL|-8.73|125.57|3
Santa Maria|CV|16.60|-22.91|2
Lospalos|TL|-8.52|127.00|3
Phuntsholing|BT|26.85|89.39|3
Mahébourg|MU|-20.41|57.70|3
Scarborough|TT|11.18|-60.74|3
Saint-Joseph|MQ|14.67|-61.04|3
Tuen Mun|HK|22.39|113.97|3
San Ignacio|BZ|17.16|-89.07|2
Rakvere|EE|59.35|26.36|3
Sillamäe|EE|59.40|27.76|3
Maardu|EE|59.47|24.98|3
Roseau|DM|15.30|-61.39|1
Savanna-la-Mar|JM|18.22|-78.13|3
Segbwema|SL|7.99|-10.95|3
Saint Peter Port|GG|49.46|-2.54|1
Greenville|LR|5.01|-9.04|3
Saint Pierre|MU|-20.22|57.52|3
Butha-Buthe|LS|-28.77|28.25|3
Gobabis|NA|-22.45|18.97|3
Tai Po|HK|22.45|114.17|3
Maubara|TL|-8.61|125.21|3
Koulamoutou|GA|-1.14|12.46|3
Bulolo|PG|-7.20|146.64|3
Monte-Carlo|MC|43.74|7.43|2
Baukau|TL|-8.48|126.46|3
Venilale|TL|-8.64|126.38|3
Sangre Grande|TT|10.59|-61.13|3
Barentu|ER|15.11|37.59|3
les Escaldes|AD|42.51|1.53|2
Ban Houakhoua|LA|20.25|100.45|3
Bijelo Polje|ME|43.04|19.75|3
Cova Figueira|CV|14.89|-24.29|3
Bambous|MU|-20.26|57.41|3
Dzaoudzi|YT|-12.78|45.26|2
Orange Walk|BZ|18.08|-88.56|2
Aleg|MR|17.05|-13.91|3
San Nicolas|AW|12.44|-69.91|2
Mangilao Village|GU|13.45|144.80|3
Trbovlje|SI|46.16|15.05|3
Cetinje|ME|42.39|18.91|3
Sukuta|GM|13.41|-16.71|3
La Trinité|MQ|14.74|-60.96|3
Żabbar|MT|35.88|14.54|3
Pérgamos|CY|35.04|33.71|3
Muang Không|LA|14.12|105.85|3
Ebaye|MH|8.77|167.74|2
San Jose Village|MP|14.97|145.62|2
Fomboni|KM|-12.29|43.74|2
Kuressaare|EE|58.25|22.50|3
Magburaka|SL|8.72|-11.95|3
Lamentin|GP|16.27|-61.63|3
Mórfou|CY|35.20|32.99|3
Nuuk|GL|64.18|-51.72|1
Brokopondo|SR|5.06|-54.98|2
Võru|EE|57.83|27.02|3
Ba|FJ|-17.53|177.67|3
Domoni|KM|-12.26|44.53|3
Pirae|PF|-17.52|-149.53|3
Gabú|GW|12.28|-14.22|2
Port Antonio|JM|18.18|-76.45|3
Basse Santa Su|GM|13.31|-14.21|3
Mahina|PF|-17.51|-149.49|3
Cibitoke|BI|-2.89|29.12|3
Gunjur|GM|13.20|-16.73|3
Kailahun|SL|8.28|-10.57|3
San Pawl il-Baħar|MT|35.95|14.42|3
Koror|PW|7.34|134.47|2
Valga|EE|57.78|26.05|3
Pemagatshel|BT|27.04|91.40|3
Weno|FM|7.45|151.84|2
Ganta|LR|7.30|-8.53|3
Kamnik|SI|46.23|14.61|3
Makokou|GA|0.57|12.86|3
Jesenice|SI|46.43|14.07|3
Luganville|VU|-15.52|167.16|2
Belmopan|BZ|17.25|-88.77|1
Avarua|CK|-21.21|-159.78|1
Rivière-Pilote|MQ|14.49|-60.90|3
Aradíppou|CY|34.95|33.59|3
Tórshavn|FO|62.01|-6.77|1
Nova Gorica|SI|45.96|13.65|3
Nako|LS|-29.62|27.77|3
Nieuw Nickerie|SR|5.93|-56.97|3
Adi Keyh|ER|14.84|39.38|3
Bisee|LC|14.02|-60.97|2
Basseterre|KN|17.30|-62.72|1
Santa Cruz|AW|12.51|-69.98|3
Al Ḩadd|BH|26.25|50.65|3
Saint-François|GP|16.25|-61.27|3
Bubanza|BI|-3.08|29.39|3
West End|BS|26.69|-78.98|3
Bissorã|GW|12.22|-15.45|3
Koror Town|PW|7.34|134.48|2
Aioun|MR|16.66|-9.61|3
Païta|NC|-22.13|166.36|3
Betio Village|KI|1.36|172.92|2
Tsimbeo|KM|-12.21|44.46|3
Anna Regina|GY|7.26|-58.51|3
Saint John|MT|35.91|14.48|3
La Condamine|MC|43.73|7.42|2
Paea|PF|-17.68|-149.58|3
Dikhil|DJ|11.10|42.37|3
Paradera|AW|12.54|-70.01|3
Ainaro|TL|-8.99|125.51|3
Robertsport|LR|6.75|-11.37|3
Sai Kung|HK|22.38|114.27|3
Paralímni|CY|35.04|33.98|3
Fgura|MT|35.87|14.51|3
Żejtun|MT|35.86|14.53|3
Pago Pago|AS|-14.28|-170.70|1
Savaneta|AW|12.45|-69.94|3
Basse-Terre|GP|16.00|-61.73|1
Garðabær|IS|64.09|-21.92|3
Sliema|MT|35.91|14.50|3
West Bay|KY|19.37|-81.42|2
Edd|ER|13.93|41.69|3
Encamp|AD|42.53|1.58|2
Aconibe|GQ|1.30|10.94|3
Bartica|GY|6.41|-58.62|3
Fuvahmulah|MV|-0.30|73.42|2
Berane|ME|42.84|19.87|3
Haz-Zebbug|MT|35.87|14.44|3
Le Gros-Morne|MQ|14.70|-61.00|3
Tāfuna|AS|-14.34|-170.72|2
Dek’emhāre|ER|15.07|39.05|3
Adda-Douéni|KM|-12.29|44.50|3
Ulcinj|ME|41.93|19.22|3
Bolama|GW|11.58|-15.48|3
Dangriga|BZ|16.97|-88.23|3
Mariehamn|AX|60.10|19.93|1
Ħamrun|MT|35.88|14.48|3
Malango|SB|-9.70|159.72|2
Cacheu|GW|12.27|-16.17|3
Laayoune Plage|EH|27.10|-13.42|2
Sarpang|BT|26.86|90.27|3
Naxxar|MT|35.91|14.44|3
Wé|NC|-20.92|167.26|3
Sima|KM|-12.20|44.28|3
Papao|PF|-17.75|-149.55|3
Big Bend|SZ|-26.82|31.93|2
Bodden Town|KY|19.28|-81.25|2
Bitam|GA|2.08|11.50|3
Añisoc|GQ|1.87|10.77|3
Ouani|KM|-12.14|44.42|3
Mirontsi|KM|-12.16|44.41|3
Dembeni|YT|-12.84|45.18|3
Gamba|GA|-2.65|10.00|3
Hithadhoo|MV|-0.60|73.08|2
Catió|GW|11.28|-15.25|3
Corozal|BZ|18.39|-88.39|3
Soma|GM|13.43|-15.53|3
Sada|YT|-12.85|45.10|3
Malkerns|SZ|-26.57|31.18|3
Tofol|FM|5.32|163.01|2
Kulhudhuffushi|MV|6.62|73.07|3
Santa Cruz|CV|15.13|-23.57|3
Arue|PF|-17.52|-149.50|3
Pedra Badejo|CV|15.14|-23.53|3
Serravalle|SM|43.97|12.48|2
Bubaque|GW|11.28|-15.83|3
Sainte-Luce|MQ|14.47|-60.92|3
Rožaje|ME|42.83|20.17|3
Pamandzi|YT|-12.80|45.28|3
Nhlangano|SZ|-27.11|31.20|3
Barrigada Village|GU|13.47|144.80|3
Ak’ordat|ER|15.55|37.88|3
Mokhotlong|LS|-29.29|29.07|3
Macouria|GF|4.91|-52.37|3
Luba|GQ|3.46|8.55|3
Mhlume|SZ|-26.03|31.85|3
Mosfellsbær|IS|64.17|-21.70|3
Saint-Esprit|MQ|14.55|-60.93|3
Cul de Sac|SX|18.05|-63.07|2
Evinayong|GQ|1.44|10.55|3
Road Town|VG|18.43|-64.62|1
San Pedro|BZ|17.92|-87.97|3
Cooper’s Town|BS|26.87|-77.51|3
Ash Shīḩānīyah|QA|25.37|51.22|3
Levuka|FJ|-18.07|179.32|3
São Filipe|CV|14.90|-24.50|3
Schifflange|LU|49.51|6.01|3
Gleno|TL|-8.72|125.44|3
Koni-Djodjo|KM|-12.23|44.48|3
Sant Julià de Lòria|AD|42.46|1.49|3
Lower Prince’s Quarter|SX|18.05|-63.04|2
Lapaha|TO|-21.18|-175.12|2
Assomada|CV|15.10|-23.68|3
Bandraboua|YT|-12.70|45.12|3
Mansôa|GW|12.07|-15.32|3
San Andros|BS|25.07|-78.05|3
Buba|GW|11.59|-15.00|3
Sabi|GM|13.23|-14.20|3
Mtsamboro|YT|-12.70|45.07|3
Bansang|GM|13.43|-14.65|3
Tsingoni|YT|-12.79|45.10|3
Moya|KM|-12.31|44.44|3
Wangdue Phodrang|BT|27.49|89.90|3
Samdrup Jongkhar|BT|26.80|91.51|3
Saint George's|GD|12.05|-61.75|1
Santa Rita Village|GU|13.39|144.67|3
Same|TL|-9.00|125.65|3
Tadine|NC|-21.55|167.88|3
Bettembourg|LU|49.52|6.10|3
Colonia|FM|9.52|138.12|2
George Town|BS|23.52|-75.79|3
Ramsey|IM|54.32|-4.39|2
Ouangani|YT|-12.85|45.14|3
Dukhān|QA|25.42|50.78|3
la Massana|AD|42.54|1.51|3
Chiconi|YT|-12.83|45.11|3
Pétange|LU|49.56|5.88|3
Benque Viejo el Carmen|BZ|17.07|-89.14|3
Moengo|SR|5.61|-54.40|3
Quebo|GW|11.33|-14.93|3
Canchungo|GW|12.07|-16.03|3
Mongmong-Toto-Maite Village|GU|13.47|144.78|3
Chalan Pago-Ordot Village|GU|13.45|144.76|3
Auki|SB|-8.77|160.70|2
Valletta|MT|35.90|14.51|1
Hluti|SZ|-27.22|31.62|3
Asau|WS|-13.52|-172.64|2
Akranes|IS|64.32|-22.07|3
Mbéni|KM|-11.50|43.38|3
Selfoss|IS|63.93|-21.00|3
Yona Village|GU|13.41|144.78|3
Tarrafal|CV|15.28|-23.75|3
Borgo Maggiore|SM|43.94|12.45|2
Mongomo|GQ|1.63|11.31|3
Thinadhoo|MV|0.53|73.00|3
Ettelbruck|LU|49.85|6.10|3
Bandrélé|YT|-12.91|45.19|3
Tivat|ME|42.44|18.69|3
Diekirch|LU|49.87|6.16|3
Saint-Pierre|PM|46.78|-56.18|1
Espargos|CV|16.76|-22.94|3
Bikenibeu Village|KI|1.37|173.12|2
Gizo|SB|-8.10|156.84|3
Siteki|SZ|-26.45|31.95|3
Kolonia|FM|6.96|158.21|3
Arta|DJ|11.53|42.85|3
Strassen|LU|49.62|6.07|3
Yung Shue Wan|HK|22.23|114.11|3
Koolbaai|SX|18.04|-63.08|2
Gustavia|BL|17.90|-62.85|1
Mana|GF|5.67|-53.78|3
Skeldon|GY|5.88|-57.13|3
Mikomeseng|GQ|2.14|10.61|3
Rosignol|GY|6.27|-57.54|3
Musay‘īd|QA|24.99|51.55|3
Piggs Peak|SZ|-25.96|31.25|3
Schaan|LI|47.16|9.51|2
Marigot|MF|18.07|-63.08|1
Kolonia Town|FM|6.96|158.21|3
Agat Village|GU|13.39|144.66|3
Bertrange|LU|49.61|6.05|3
Porto Novo|CV|17.02|-25.06|3
Samtse|BT|26.90|89.10|3
Rebola|GQ|3.72|8.83|3
Thaba-Tseka|LS|-29.52|28.61|3
Calheta|CV|15.19|-23.59|3
Marsh Harbour|BS|26.54|-77.06|3
Belvaux|LU|49.51|5.92|3
Differdange|LU|49.52|5.89|3
Madīnat ash Shamāl|QA|26.13|51.20|3
Sisimiut|GL|66.94|-53.67|2
Punta Gorda|BZ|16.10|-88.81|3
Vaduz|LI|47.14|9.52|1
Afaahiti|PF|-17.74|-149.32|3
Al Wukayr|QA|25.15|51.54|3
Sint Michiel Liber|CW|12.15|-68.98|2
Teyateyaneng|LS|-29.15|27.75|3
Naifaru|MV|5.44|73.37|3
Ngong Ping|HK|22.26|113.90|3
Hulhumale|MV|4.21|73.54|3
Nieuw Amsterdam|SR|5.89|-55.09|3
Vaitape|PF|-16.51|-151.75|3
Poindimié|NC|-20.93|165.33|3
Mahaica Village|GY|6.68|-57.92|3
Jakar|BT|27.55|90.75|3
Bourail|NC|-21.57|165.50|3
Apatou|GF|5.16|-54.34|3
Triesen|LI|47.11|9.53|2
Klaksvík|FO|62.23|-6.59|2
Otutara|PF|-17.77|-149.41|3
Cogo|GQ|1.08|9.69|3
Vieux Fort|LC|13.72|-60.95|2
Koné|NC|-21.06|164.87|3
Houaïlou|NC|-21.28|165.62|3
Lobamba|SZ|-26.47|31.20|3
Mulifanua|WS|-13.83|-172.04|2
San Marino|SM|43.94|12.45|1
Funafuti|TV|-8.52|179.19|1
Balzers|LI|47.07|9.50|3
San Antonio de Palé|GQ|-1.41|5.63|3
Mariënburg|SR|5.88|-55.04|3
Ilulissat|GL|69.22|-51.10|2
Fayaoué|NC|-20.65|166.54|3
Kapok|BN|5.02|115.05|3
Seltjarnarnes|IS|64.15|-21.99|3
Neiafu|TO|-18.65|-173.98|2
Placencia|BZ|16.51|-88.37|3
Paopao|PF|-17.52|-149.82|3
Vestmannaeyjar|IS|63.44|-20.27|3
Mahdia|GY|5.27|-59.15|3
Anse Boileau|SC|-4.72|55.48|2
Bel Ombre|SC|-4.62|55.42|2
Vuvulane|SZ|-26.07|31.88|3
Wageningen|SR|5.76|-56.67|3
Beau Vallon|SC|-4.62|55.43|3
Cascade|SC|-4.67|55.50|3
Parika|GY|6.84|-58.43|3
Leone|AS|-14.34|-170.78|2
Eschen|LI|47.21|9.52|3
Albina|SR|5.50|-54.06|3
Bangar|BN|4.71|115.07|3
Grand-Santi|GF|4.27|-54.38|3
Agana Heights Village|GU|13.47|144.75|3
Teaoraereke Village|KI|1.33|173.01|3
Anse Royale|SC|-4.73|55.52|3
Peel|IM|54.22|-4.69|2
Teseney|ER|15.11|36.66|3
High Rock|BS|26.61|-78.28|3
Cockburn Town|TC|21.46|-71.14|1
Jomala|AX|60.15|19.95|2
Speightstown|BB|13.25|-59.64|2
Portsmouth|DM|15.58|-61.47|2
Mauren|LI|47.22|9.54|3
Fontvieille|MC|43.73|7.42|3
Canala|NC|-21.53|165.95|3
Port Erin|IM|54.08|-4.75|3
Shipyard|BZ|17.89|-88.65|3
Holhol|DJ|11.31|42.93|3
Haveluloto|TO|-21.15|-175.21|3
Micoud|LC|13.82|-60.90|3
Kwaluseni|SZ|-26.48|31.33|3
Gouyave|GD|12.16|-61.73|2
Ar Ruways|QA|26.14|51.21|3
Canillo|AD|42.57|1.60|3
Qaqortoq|GL|60.72|-46.04|3
Groningen|SR|5.80|-55.47|3
Faleniu|AS|-14.33|-170.74|3
Sinnamary|GF|5.38|-52.96|3
Domagnano|SM|43.95|12.47|3
Castletown|IM|54.07|-4.65|3
Kralendijk|BQ|12.15|-68.27|1
Vreed-en-Hoop|GY|6.81|-58.20|3
Ordino|AD|42.56|1.53|3
Dhidhdhoo|MV|6.89|73.11|3
Pajo|BT|27.53|89.88|3
Trashi Yangtse|BT|27.61|91.50|3
Aasiaat|GL|68.71|-52.87|3
Saint-Roman|MC|43.75|7.43|3
Moneghetti|MC|43.74|7.42|3
Maafushi|MV|3.94|73.49|3
Eglise Catholique, Centrale GIKO|RW|-1.94|29.81|3
Tatakamotonga|TO|-21.19|-175.12|3
Norsup|VU|-16.07|167.40|2
Dorp Antriol|BQ|12.17|-68.27|2
Vaini|TO|-21.19|-175.18|3
Viligili|MV|0.76|73.43|3
Fig Tree|KN|17.13|-62.60|2
Soufrière|LC|13.86|-61.06|3
Funadhoo|MV|6.15|73.29|3
Dennery|LC|13.91|-60.89|3
Maniitsoq|GL|65.42|-52.90|3
Grindavík|IS|63.84|-22.44|3
Upper Hell's Gate|BQ|17.64|-63.23|2
Eydhafushi|MV|5.10|73.07|3
Hoyvík|FO|62.03|-6.78|2
Bairiki Village|KI|1.33|172.98|3
Cruz Bay|VI|18.33|-64.79|2
Saint-Georges|GF|3.89|-51.80|3
Buala|SB|-8.14|159.59|3
Brownsweg|SR|5.00|-55.15|3
Triesenberg|LI|47.12|9.54|3
Marigot|DM|15.54|-61.28|2
Ísafjörður|IS|66.07|-23.13|3
Berekua|DM|15.23|-61.32|3
Faleula|WS|-13.79|-171.83|3
Takamaka|SC|-4.77|55.50|3
Market Shop|KN|17.13|-62.57|2
All Saints|AG|17.07|-61.79|2
Fiorentino|SM|43.91|12.46|3
Umm Bāb|QA|25.21|50.81|3
Grenville|GD|12.12|-61.62|2
Saint Paul’s|KN|17.41|-62.84|3
Andros Town|BS|24.71|-77.77|3
Barber|CW|12.29|-69.07|2
Finström|AX|60.27|19.93|2
Arijejen|NR|-0.53|166.91|2
Mahaut|DM|15.36|-61.40|3
Pas de la Casa|AD|42.54|1.73|3
Gros Islet|LC|14.07|-60.95|3
Middle Island|KN|17.33|-62.81|3
Eita Village|KI|1.36|173.08|3
Oistins|BB|13.07|-59.55|2
Victoria|GD|12.19|-61.71|3
Dorp Soto|CW|12.28|-69.11|3
Roura|GF|4.73|-52.32|3
Siusega|WS|-13.84|-171.81|3
Stanley|FK|-51.69|-57.86|1
Malie|WS|-13.80|-171.85|3
Saint Joseph|DM|15.40|-61.43|3
Port Glaud|SC|-4.67|55.42|3
Mahaicony Village|GY|6.58|-57.80|3
Aūa|AS|-14.28|-170.66|3
Bonriki Village|KI|1.38|173.14|3
Onverwacht|SR|5.59|-55.19|3
Sok Kwu Wan|HK|22.20|114.13|3
Fasito‘outa|WS|-13.81|-171.94|3
Arno|MH|7.07|171.55|2
Longyearbyen|SJ|78.22|15.65|1
Nicola Town|KN|17.38|-62.75|3
Mapusagafou|AS|-14.33|-170.75|3
Vaiusu|WS|-13.83|-171.79|3
The Valley|AI|18.22|-63.06|1
Temaiku Village|KI|1.36|173.16|3
Goubétto|DJ|11.42|43.00|3
Port-Olry|VU|-15.04|167.07|3
Wesley|DM|15.57|-61.32|3
Praslin|LC|13.88|-60.90|3
Saint George|BM|32.38|-64.68|2
Afega|WS|-13.80|-171.85|3
Tabwakea Village|KI|2.02|-157.49|3
Piggotts|AG|17.12|-61.80|2
Dorra|DJ|12.15|42.48|3
Argir|FO|62.00|-6.77|3
Fagatogo|AS|-14.28|-170.69|3
Paamiut|GL|61.99|-49.67|3
Canaries|LC|13.90|-61.06|3
Ruggell|LI|47.24|9.53|3
Gâlâfi|DJ|11.72|41.84|3
Makin Village|KI|3.36|172.98|3
Lemland|AX|60.07|20.08|3
Tasiilaq|GL|65.61|-37.64|3
London Village|KI|1.98|-157.48|3
Nofoali‘i|WS|-13.82|-171.96|3
Valley of Peace|BZ|17.33|-88.83|3
Denigomodu|NR|-0.53|166.91|2
Banraeaba Village|KI|1.35|173.03|3
Laxey|IM|54.23|-4.40|3
Bathsheba|BB|13.21|-59.53|3
Clarence Town|BS|23.10|-74.98|3
Tulagi|SB|-9.10|160.15|3
Pangai|TO|-19.81|-174.35|3
Trinity|KN|17.30|-62.78|3
Saltvik|AX|60.28|20.05|3
Georgetown|VC|13.28|-61.12|2
Liberta|AG|17.04|-61.79|3
Bolands|AG|17.07|-61.87|3
Loyada|DJ|11.46|43.25|3
East End|KY|19.30|-81.12|3
Narsaq|GL|60.91|-46.05|3
Vágur|FO|61.47|-6.81|3
Fuglafjørður|FO|62.24|-6.81|3
Charlestown|KN|17.13|-62.62|3
Acquaviva|SM|43.95|12.42|3
Dunmore Town|BS|25.50|-76.64|3
Nanortalik|GL|60.14|-45.24|3
Dorp Rincón|BQ|12.23|-68.33|3
Solosolo|WS|-13.88|-171.64|3
Vailima|WS|-13.86|-171.76|3
Alaïli Ḏaḏḏa‘|DJ|12.42|42.90|3
Isangel|VU|-19.54|169.28|3
Vaitogi|AS|-14.36|-170.73|3
Potters Village|AG|17.11|-61.82|3
Arinsal|AD|42.57|1.48|3
Soufrière|DM|15.23|-61.36|3
Salisbury|DM|15.44|-61.44|3
Menen|NR|-0.55|166.95|2
Philipsburg|SX|18.03|-63.05|1
Hammarland|AX|60.22|19.75|3
Castle Bruce|DM|15.44|-61.26|3
Byera Village|VC|13.26|-61.12|3
Holetown|BB|13.19|-59.64|3
Qasigiannguit|GL|68.82|-51.19|3
La Plaine|DM|15.33|-61.25|3
Codrington|AG|17.63|-61.83|3
Saint David’s|GD|12.05|-61.67|3
Sauteurs|GD|12.22|-61.64|3
Uummannaq|GL|70.67|-52.13|3
Vestmanna|FO|62.15|-7.17|3
Gamprin|LI|47.22|9.51|3
Malaeimi|AS|-14.32|-170.73|3
McMurdo Station|AQ|-77.85|166.68|2
Anse La Raye|LC|13.95|-61.04|3
‘Ohonua|TO|-21.33|-174.95|3
Tvøroyri|FO|61.56|-6.81|3
Pointe Michel|DM|15.26|-61.37|3
Jabor|MH|5.92|169.64|3
Mata-Utu|WF|-13.28|-176.17|1
Dorp Tera Kora|BQ|12.13|-68.27|3
North Side|KY|19.35|-81.20|3
Faetano|SM|43.93|12.50|3
Sola|VU|-13.88|167.55|3
Santo António|ST|1.64|7.42|2
Vailoatai|AS|-14.36|-170.78|3
Miquelon|PM|47.10|-56.38|2
Laborie|LC|13.75|-60.98|3
Kirakira|SB|-10.45|161.92|3
Mentiri|BN|4.97|115.02|3
Yaren|NR|-0.55|166.93|1
Kolonga|TO|-21.13|-175.07|3
Oranjestad|BQ|17.48|-62.99|3
Sund|AX|60.25|20.12|3
Sørvágur|FO|62.07|-7.31|3
El Tarter|AD|42.58|1.65|3
Hagåtña|GU|13.48|144.75|1
Biabou|VC|13.19|-61.14|3
Kollafjørður|FO|62.11|-6.91|3
Miðvágur|FO|62.05|-7.19|3
Eckerö|AX|60.21|19.61|3
Alapi Village|TV|-8.52|179.20|2
Fakaifou Village|TV|-8.52|179.20|2
Schellenberg|LI|47.23|9.55|3
Hillsborough|GD|12.48|-61.46|3
Brades|MS|16.79|-62.21|2
Barrouallie|VC|13.24|-61.27|3
Nema|FM|6.99|152.57|3
Parham|AG|17.10|-61.77|3
Poggio di Chiesanuova|SM|43.90|12.42|3
Blowing Point Village|AI|18.18|-63.09|2
Crane|BB|13.10|-59.45|3
Monte Giardino|SM|43.91|12.48|3
Hamilton|BM|32.29|-64.78|1
Wotje|MH|9.45|170.24|3
Kingston|NF|-29.05|167.97|1
Ta'ū|AS|-14.23|-169.51|3
Mili|MH|6.08|171.74|3
Port Elizabeth|VC|13.01|-61.24|3
Vatican City|VA|41.90|12.45|1
Hihifo|TO|-15.95|-173.80|3
Namdrik|MH|5.60|168.10|3
Baiti|NR|-0.51|166.93|3
Cayon|KN|17.35|-62.73|3
Sandy Point Town|KN|17.36|-62.85|3
Sandavágur|FO|62.05|-7.15|3
Chateaubelair|VC|13.29|-61.24|3
Ebon|MH|4.58|168.70|3
Lakatoro|VU|-16.10|167.42|3
Kloulklubed|PW|7.04|134.26|2
Ngatik|FM|5.79|157.16|3
Jamestown|SH|-15.94|-5.72|1
Föglö|AX|60.02|20.42|3
Alofi|NU|-19.05|-169.92|1
Greenland|BB|13.26|-59.58|3
Falmouth|AG|17.03|-61.78|3
Murilo|FM|8.69|152.34|3
Kili|MH|5.64|169.12|3
Monkey Hill|KN|17.32|-62.73|3
Dieppe Bay Town|KN|17.41|-62.81|3
Savave Village|TV|-8.03|178.31|3
Ulimang|PW|7.62|134.64|3
Lata|SB|-10.72|165.80|3
Georgetown|SH|-7.93|-14.41|2
Atafu Village|TK|-8.54|-172.52|2
Brändö|AX|60.41|21.05|3
Flying Fish Cove|CX|-10.42|105.68|1
The Bottom|BQ|17.63|-63.25|3
Mengellang|PW|7.70|134.63|3
Likiep|MH|9.83|169.31|3
Leava|WF|-14.29|-178.16|2
Geta|AX|60.37|19.84|3
Ailuk|MH|10.22|169.98|3
Ujae|MH|8.93|165.76|3
Nukunonu|TK|-9.20|-171.85|2
Vårdö|AX|60.25|20.38|3
Tanrake Village|TV|-7.25|177.15|3
Anabar|NR|-0.51|166.95|3
Planken|LI|47.19|9.54|3
Choiseul|LC|13.77|-61.05|3
Uaboe|NR|-0.51|166.92|3
Ngchesar Hamlet|PW|7.47|134.61|3
Sandy Ground Village|AI|18.20|-63.09|2
Melekeok Village|PW|7.50|134.64|3
Edinburgh of the Seven Seas|SH|-37.07|-12.31|2
Ngchemiangel|PW|7.45|134.48|3
Toga Village|TV|-6.29|176.31|3
Ofu|AS|-14.18|-169.68|3
Asau Village|TV|-7.49|178.68|3
Alo|WF|-14.31|-178.11|2
Kulia Village|TV|-6.11|177.33|3
Ngerkeai|PW|7.55|134.64|3
Ngardmau|PW|7.61|134.57|3
Fais|FM|9.77|140.52|3
Angaur State|PW|6.91|134.13|3
Kayangel|PW|8.08|134.72|3
Ijuw|NR|-0.52|166.96|3
Layou|VC|13.20|-61.27|3
West Island|CC|-12.16|96.82|1
Fale old settlement|TK|-9.39|-171.25|2
Adamstown|PN|-25.07|-130.10|1
Port-aux-Français|TF|-49.35|70.22|1
Olonkinbyen|SJ|70.92|-8.72|2
Grytviken|GS|-54.28|-36.51|1
West End Village|AI|18.17|-63.15|3
The Quarter|AI|18.21|-63.04|3
Farrington|AI|18.21|-63.02|3
Stoney Ground|AI|18.22|-63.05|3
South Hill Village|AI|18.19|-63.09|3
North Side|AI|18.23|-63.04|3
North Hill Village|AI|18.21|-63.08|3
Island Harbour|AI|18.26|-63.01|3
George Hill|AI|18.20|-63.07|3
Welchman Hall|BB|13.19|-59.58|3
Four Cross Roads|BB|13.17|-59.52|3
Checker Hall|BB|13.28|-59.64|3
Mai-Mne|ER|14.55|38.50|3
Ahau|FJ|-12.50|177.05|3
Tubou|FJ|-18.24|-178.81|3
Palikir - National Government Center|FM|6.92|158.16|1
Rumung|FM|9.62|138.15|3
Kapingamarangi|FM|1.08|154.81|3
Torteval|GG|49.43|-2.65|2
Saint Sampson|GG|49.48|-2.52|2
St Anne|GG|49.72|-2.21|3
Saint Saviour|GG|49.46|-2.64|3
Castel|GG|49.47|-2.60|3
Saint Andrew|GG|49.44|-2.58|3
St Martin|GG|49.44|-2.55|3
Santon|IM|54.12|-4.58|3
Port Saint Mary|IM|54.07|-4.74|3
Patrick|IM|54.20|-4.69|3
Onchan|IM|54.17|-4.45|3
Maughold|IM|54.30|-4.32|3
Lezayre|IM|54.32|-4.42|3
Le Hocq|JE|49.17|-2.06|2
Little Cayman|KY|19.66|-80.11|3
Saint Peters|MS|16.77|-62.22|2
Plymouth|MS|16.71|-62.21|1
Yangor|NR|-0.54|166.91|3
Anibare|NR|-0.53|166.95|3
Ngerulmud|PW|7.50|134.62|1
Taro|SB|-6.71|156.40|3
La Passe|SC|-4.35|55.83|3
Trindade|ST|0.30|6.68|2
São João dos Angolares|ST|0.13|6.65|3
Guadalupe|ST|0.38|6.64|3
Saratamata|VU|-15.29|167.97|3
Santorini|GR|36.39|25.46|2
Mykonos|GR|37.45|25.33|2
Crete|GR|35.24|24.81|2
Corfu|GR|39.62|19.92|2
Bali|ID|-8.41|115.19|2
Maldives|MV|3.2|73.22|2
Amalfi Coast|IT|40.63|14.6|2
Positano|IT|40.63|14.48|2
Cinque Terre|IT|44.13|9.71|2
Lake Como|IT|46.0|9.26|2
Capri|IT|40.55|14.24|2
Sardinia|IT|40.12|9.01|2
Sicily|IT|37.6|14.02|2
Tuscany|IT|43.35|11.02|2
Bora Bora|PF|-16.5|-151.74|2
Tahiti|PF|-17.65|-149.43|2
Maui|US|20.8|-156.33|2
Kauai|US|22.07|-159.5|2
Hawaii|US|19.6|-155.5|2
Banff|CA|51.18|-115.57|2
Whistler|CA|50.12|-122.95|2
Niagara Falls|CA|43.09|-79.07|2
Queenstown|NZ|-45.03|168.66|2
Cappadocia|TR|38.64|34.83|2
Petra|JO|30.33|35.44|2
Machu Picchu|PE|-13.16|-72.55|2
Tulum|MX|20.21|-87.46|2
Cabo San Lucas|MX|22.89|-109.92|2
Ibiza|ES|38.91|1.43|2
Mallorca|ES|39.7|3.0|2
Tenerife|ES|28.29|-16.63|2
Madeira|PT|32.76|-16.96|2
Azores|PT|37.74|-25.68|2
Algarve|PT|37.02|-7.93|2
Dubrovnik|HR|42.65|18.09|2
Hallstatt|AT|47.56|13.65|2
Interlaken|CH|46.69|7.86|2
Zermatt|CH|46.02|7.75|2
Lucerne|CH|47.05|8.31|2
Bruges|BE|51.21|3.22|2
Phuket|TH|7.88|98.39|2
Krabi|TH|8.09|98.91|2
Koh Samui|TH|9.51|100.01|2
Ha Long Bay|VN|20.91|107.18|2
Hoi An|VN|15.88|108.33|2
Nara|JP|34.69|135.8|2
Mount Fuji|JP|35.36|138.73|2
Jeju|KR|33.5|126.53|2
Serengeti|TZ|-2.33|34.83|2
Seychelles|SC|-4.68|55.49|2
Mauritius|MU|-20.2|57.5|2
Victoria Falls|ZW|-17.92|25.86|2
Galápagos|EC|-0.74|-90.31|2
Patagonia|AR|-49.3|-73.0|2
Ushuaia|AR|-54.8|-68.3|2
Easter Island|CL|-27.11|-109.35|2
Aspen|US|39.19|-106.82|2
Yellowstone|US|44.43|-110.59|2
Grand Canyon|US|36.1|-112.1|2
Yosemite|US|37.87|-119.54|2
Napa Valley|US|38.3|-122.29|2
Key West|US|24.56|-81.78|2
Lake Tahoe|US|39.1|-120.03|2
Disney World|US|28.39|-81.56|2
Disneyland Paris|FR|48.87|2.78|2
Provence|FR|43.95|5.5|2
French Riviera|FR|43.55|7.02|2
Lofoten|NO|68.2|13.6|2
Lapland|FI|66.5|25.72|2
Faroe Islands|FO|62.0|-6.79|2
Isle of Skye|GB|57.27|-6.22|2
Cotswolds|GB|51.83|-1.68|2
Lake District|GB|54.46|-3.09|2
Eilat|IL|29.56|34.95|2
Dead Sea|IL|31.5|35.48|2
Great Barrier Reef|AU|-18.29|147.7|2
Uluru|AU|-25.34|131.04|2
Fiji|FJ|-17.71|178.07|2
Bahamas|BS|24.25|-76.0|2
Turks and Caicos|TC|21.69|-71.8|2
Aruba|AW|12.52|-69.97|2
St. Lucia|LC|13.91|-60.98|2
Barbados|BB|13.19|-59.54|2
Jamaica|JM|18.11|-77.3|2
Costa Rica|CR|9.75|-83.75|2
Iceland|IS|64.96|-19.02|2
Antarctica|AQ|-75|0|2`;
