set -e
mkdir -p wdi-check
cd wdi-check
fetch() {
 idx=$1
 url="https://api.worldbank.org/v2/en/country/UZB/indicator/$2?source=2&format=json&per_page=500&page=1"
 curl --retry 1 --retry-delay 1 -fsSL --max-time 40 "$url" -o "$idx.json" -w "$idx %{http_code} %{size_download}\n"
}
fetch 5 'SP.POP.0014.TO.ZS;SP.POP.1564.TO.ZS;SP.POP.65UP.TO.ZS;SP.POP.TOTL.FE.ZS;SP.POP.TOTL.MA.ZS' &
fetch 6 'SH.STA.BASS.ZS;SH.IMM.MEAS;SH.IMM.IDPT;SH.XPD.OOPC.CH.ZS;SH.DYN.NMRT' &
fetch 7 'EG.FEC.RNEW.ZS;EG.ELC.RNEW.ZS;EG.CFT.ACCS.ZS;AG.LND.FRST.ZS;AG.LND.ARBL.ZS' &
fetch 8 'IT.CEL.SETS.P2;IT.NET.BBND.P2;IT.NET.SECR.P6;SE.XPD.TOTL.GD.ZS;SE.PRM.ENRR' &
fetch 9 'SL.TLF.CACT.FE.ZS;SL.TLF.CACT.MA.ZS;SL.TLF.TOTL.FE.ZS;SL.AGR.EMPL.ZS;SL.SRV.EMPL.ZS' &
fetch 10 'SL.IND.EMPL.ZS;SL.EMP.VULN.ZS;SL.EMP.WORK.ZS;SL.EMP.SELF.ZS;SL.EMP.TOTL.SP.ZS' &
wait
