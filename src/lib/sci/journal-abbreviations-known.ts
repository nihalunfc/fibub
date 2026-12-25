// About 300 well-known science journals: full title = ISO 4 abbreviation (| the NLM / MEDLINE form where it is not simply the same without dots).
// Written by fibub from general knowledge and checked against the abbreviation rules in tests/research2/journal-abbreviations.mjs. Titles are for lookup only.
export const KNOWN_TEXT = `
Nature
Science
Cell
The Lancet = Lancet
JAMA
The BMJ = BMJ
The New England Journal of Medicine = N. Engl. J. Med.
Proceedings of the National Academy of Sciences of the United States of America = Proc. Natl. Acad. Sci. U. S. A. | Proc Natl Acad Sci U S A
Proceedings of the National Academy of Sciences = Proc. Natl. Acad. Sci. U. S. A. | Proc Natl Acad Sci U S A
Nature Communications = Nat. Commun.
Nature Methods = Nat. Methods
Nature Medicine = Nat. Med.
Nature Genetics = Nat. Genet.
Nature Biotechnology = Nat. Biotechnol.
Nature Neuroscience = Nat. Neurosci.
Nature Chemistry = Nat. Chem.
Nature Physics = Nat. Phys.
Nature Materials = Nat. Mater.
Nature Nanotechnology = Nat. Nanotechnol.
Nature Photonics = Nat. Photonics
Nature Geoscience = Nat. Geosci.
Nature Climate Change = Nat. Clim. Change
Nature Immunology = Nat. Immunol.
Nature Cell Biology = Nat. Cell Biol.
Nature Reviews Genetics = Nat. Rev. Genet.
Nature Reviews Drug Discovery = Nat. Rev. Drug Discov.
Nature Reviews Cancer = Nat. Rev. Cancer
Nature Reviews Neuroscience = Nat. Rev. Neurosci.
Nature Reviews Microbiology = Nat. Rev. Microbiol.
Nature Structural & Molecular Biology = Nat. Struct. Mol. Biol.
Nature Chemical Biology = Nat. Chem. Biol.
Nature Ecology & Evolution = Nat. Ecol. Evol.
Nature Energy = Nat. Energy
Nature Astronomy = Nat. Astron.
Scientific Reports = Sci. Rep.
Science Advances = Sci. Adv.
Science Translational Medicine = Sci. Transl. Med.
Science Signaling = Sci. Signal.
PLoS ONE = PLoS ONE | PLoS One
PLoS Biology = PLoS Biol.
PLoS Medicine = PLoS Med.
PLoS Genetics = PLoS Genet.
PLoS Computational Biology = PLoS Comput. Biol.
PLoS Pathogens = PLoS Pathog.
PLoS Neglected Tropical Diseases = PLoS Negl. Trop. Dis.
eLife
Cell Reports = Cell Rep.
Cell Metabolism = Cell Metab.
Cell Stem Cell = Cell Stem Cell
Molecular Cell = Mol. Cell
Developmental Cell = Dev. Cell
Current Biology = Curr. Biol.
Neuron
Immunity
Cancer Cell = Cancer Cell
Genome Research = Genome Res.
Genome Biology = Genome Biol.
Genes & Development = Genes Dev.
Nucleic Acids Research = Nucleic Acids Res.
Bioinformatics
BMC Bioinformatics = BMC Bioinform.
BMC Genomics = BMC Genomics
Molecular Biology of the Cell = Mol. Biol. Cell
The EMBO Journal = EMBO J.
EMBO Reports = EMBO Rep.
Journal of Cell Biology = J. Cell Biol.
Journal of Cell Science = J. Cell Sci.
Journal of Biological Chemistry = J. Biol. Chem.
Journal of Molecular Biology = J. Mol. Biol.
Journal of Bacteriology = J. Bacteriol.
Journal of Virology = J. Virol.
Journal of Immunology = J. Immunol.
Journal of Experimental Medicine = J. Exp. Med.
Journal of Clinical Investigation = J. Clin. Investig. | J Clin Invest
Journal of Neuroscience = J. Neurosci.
Journal of Neurophysiology = J. Neurophysiol.
Journal of Neurochemistry = J. Neurochem.
Biochemistry
Biochemical Journal = Biochem. J.
Biochimica et Biophysica Acta = Biochim. Biophys. Acta
Biophysical Journal = Biophys. J.
Biochemical and Biophysical Research Communications = Biochem. Biophys. Res. Commun.
FEBS Letters = FEBS Lett.
FEBS Journal = FEBS J.
Protein Science = Protein Sci.
Proteins
Structure
Journal of Proteome Research = J. Proteome Res.
Molecular & Cellular Proteomics = Mol. Cell. Proteomics
Analytical Chemistry = Anal. Chem.
Analytical Biochemistry = Anal. Biochem.
Journal of Chromatography A = J. Chromatogr. A
Journal of the American Society for Mass Spectrometry = J. Am. Soc. Mass Spectrom.
Rapid Communications in Mass Spectrometry = Rapid Commun. Mass Spectrom.
Mass Spectrometry Reviews = Mass Spectrom. Rev.
Journal of the American Chemical Society = J. Am. Chem. Soc.
Angewandte Chemie International Edition = Angew. Chem. Int. Ed. | Angew Chem Int Ed Engl
Chemical Reviews = Chem. Rev.
Chemical Science = Chem. Sci.
Chemical Communications = Chem. Commun.
Chemical Society Reviews = Chem. Soc. Rev.
Chemistry - A European Journal = Chem. Eur. J.
Journal of Organic Chemistry = J. Org. Chem.
Organic Letters = Org. Lett.
Journal of Medicinal Chemistry = J. Med. Chem.
Journal of Natural Products = J. Nat. Prod.
Inorganic Chemistry = Inorg. Chem.
Organometallics
Dalton Transactions = Dalton Trans.
Journal of Physical Chemistry A = J. Phys. Chem. A
Journal of Physical Chemistry B = J. Phys. Chem. B
Journal of Physical Chemistry C = J. Phys. Chem. C
Journal of Physical Chemistry Letters = J. Phys. Chem. Lett.
Journal of Chemical Physics = J. Chem. Phys.
Journal of Chemical Theory and Computation = J. Chem. Theory Comput.
Journal of Computational Chemistry = J. Comput. Chem.
Journal of Chemical Information and Modeling = J. Chem. Inf. Model.
Physical Chemistry Chemical Physics = Phys. Chem. Chem. Phys.
Chemical Physics Letters = Chem. Phys. Lett.
Chemical Physics = Chem. Phys.
Macromolecules
Langmuir
ACS Nano = ACS Nano
ACS Catalysis = ACS Catal.
ACS Applied Materials & Interfaces = ACS Appl. Mater. Interfaces
ACS Energy Letters = ACS Energy Lett.
ACS Chemical Biology = ACS Chem. Biol.
ACS Central Science = ACS Cent. Sci.
Nano Letters = Nano Lett.
Chemistry of Materials = Chem. Mater.
Journal of Catalysis = J. Catal.
Journal of Materials Chemistry A = J. Mater. Chem. A
Journal of Materials Chemistry C = J. Mater. Chem. C
Energy & Environmental Science = Energy Environ. Sci.
Environmental Science & Technology = Environ. Sci. Technol.
Advanced Materials = Adv. Mater.
Advanced Functional Materials = Adv. Funct. Mater.
Advanced Energy Materials = Adv. Energy Mater.
Advanced Science = Adv. Sci.
Small
Applied Catalysis B: Environmental = Appl. Catal. B: Environ.
Journal of Power Sources = J. Power Sources
Electrochimica Acta = Electrochim. Acta
Journal of the Electrochemical Society = J. Electrochem. Soc.
Carbon
Polymer
Journal of Polymer Science = J. Polym. Sci.
Journal of Colloid and Interface Science = J. Colloid Interface Sci.
Fuel
Energy
Physical Review Letters = Phys. Rev. Lett.
Physical Review A = Phys. Rev. A
Physical Review B = Phys. Rev. B
Physical Review C = Phys. Rev. C
Physical Review D = Phys. Rev. D
Physical Review E = Phys. Rev. E
Physical Review X = Phys. Rev. X
Physical Review Applied = Phys. Rev. Appl.
Physical Review Research = Phys. Rev. Res.
Reviews of Modern Physics = Rev. Mod. Phys.
Physics Letters B = Phys. Lett. B
Physics Reports = Phys. Rep.
Annals of Physics = Ann. Phys.
Nuclear Physics A = Nucl. Phys. A
Nuclear Physics B = Nucl. Phys. B
European Physical Journal C = Eur. Phys. J. C
Journal of High Energy Physics = J. High Energy Phys.
Journal of Physics A: Mathematical and Theoretical = J. Phys. A: Math. Theor.
Journal of Physics B: Atomic, Molecular and Optical Physics = J. Phys. B: At. Mol. Opt. Phys.
Journal of Physics: Condensed Matter = J. Phys.: Condens. Matter
New Journal of Physics = New J. Phys.
Reports on Progress in Physics = Rep. Prog. Phys.
Classical and Quantum Gravity = Class. Quantum Gravity
Communications in Mathematical Physics = Commun. Math. Phys.
Journal of Mathematical Physics = J. Math. Phys.
Applied Physics Letters = Appl. Phys. Lett.
Journal of Applied Physics = J. Appl. Phys.
Review of Scientific Instruments = Rev. Sci. Instrum.
Optics Letters = Opt. Lett.
Optics Express = Opt. Express
Optica
Applied Optics = Appl. Opt.
Journal of the Optical Society of America A = J. Opt. Soc. Am. A
Journal of the Optical Society of America B = J. Opt. Soc. Am. B
Laser & Photonics Reviews = Laser Photonics Rev.
IEEE Transactions on Information Theory = IEEE Trans. Inf. Theory
IEEE Transactions on Pattern Analysis and Machine Intelligence = IEEE Trans. Pattern Anal. Mach. Intell.
IEEE Transactions on Signal Processing = IEEE Trans. Signal Process.
IEEE Transactions on Image Processing = IEEE Trans. Image Process.
IEEE Transactions on Medical Imaging = IEEE Trans. Med. Imaging
IEEE Transactions on Neural Networks and Learning Systems = IEEE Trans. Neural Netw. Learn. Syst.
IEEE Transactions on Automatic Control = IEEE Trans. Autom. Control
IEEE Transactions on Biomedical Engineering = IEEE Trans. Biomed. Eng.
IEEE Journal of Solid-State Circuits = IEEE J. Solid-State Circuits
Proceedings of the IEEE = Proc. IEEE
Journal of the ACM = J. ACM
Communications of the ACM = Commun. ACM
SIAM Journal on Computing = SIAM J. Comput.
SIAM Review = SIAM Rev.
SIAM Journal on Numerical Analysis = SIAM J. Numer. Anal.
Journal of Machine Learning Research = J. Mach. Learn. Res.
Machine Learning = Mach. Learn.
Neural Computation = Neural Comput.
Neural Networks = Neural Netw.
Artificial Intelligence = Artif. Intell.
Pattern Recognition = Pattern Recognit.
Information Sciences = Inf. Sci.
Journal of Computational Physics = J. Comput. Phys.
Annals of Mathematics = Ann. Math.
Inventiones Mathematicae = Invent. Math.
Journal of the American Mathematical Society = J. Am. Math. Soc.
Duke Mathematical Journal = Duke Math. J.
Journal of Differential Equations = J. Differ. Equ.
Mathematics of Computation = Math. Comput.
Numerische Mathematik = Numer. Math.
Journal of Number Theory = J. Number Theory
Journal of Statistical Software = J. Stat. Softw.
Journal of the American Statistical Association = J. Am. Stat. Assoc.
Journal of the Royal Statistical Society = J. R. Stat. Soc.
The Annals of Statistics = Ann. Stat.
Biometrika
Biometrics
Statistics in Medicine = Stat. Med.
Astrophysical Journal = Astrophys. J.
The Astrophysical Journal Letters = Astrophys. J. Lett.
The Astrophysical Journal Supplement Series = Astrophys. J. Suppl. Ser.
The Astronomical Journal = Astron. J.
Astronomy & Astrophysics = Astron. Astrophys.
Monthly Notices of the Royal Astronomical Society = Mon. Not. R. Astron. Soc.
Journal of Cosmology and Astroparticle Physics = J. Cosmol. Astropart. Phys.
Publications of the Astronomical Society of the Pacific = Publ. Astron. Soc. Pac.
Icarus
Solar Physics = Sol. Phys.
Space Science Reviews = Space Sci. Rev.
Geophysical Research Letters = Geophys. Res. Lett.
Journal of Geophysical Research = J. Geophys. Res.
Earth and Planetary Science Letters = Earth Planet. Sci. Lett.
Geochimica et Cosmochimica Acta = Geochim. Cosmochim. Acta
Geology
Journal of Climate = J. Clim.
Journal of the Atmospheric Sciences = J. Atmos. Sci.
Atmospheric Chemistry and Physics = Atmos. Chem. Phys.
Remote Sensing of Environment = Remote Sens. Environ.
Quaternary Science Reviews = Quat. Sci. Rev.
Global Change Biology = Glob. Change Biol.
Global Biogeochemical Cycles = Glob. Biogeochem. Cycles
Water Resources Research = Water Resour. Res.
Journal of Hydrology = J. Hydrol.
Ecology
Ecology Letters = Ecol. Lett.
Ecological Monographs = Ecol. Monogr.
Journal of Ecology = J. Ecol.
Journal of Animal Ecology = J. Anim. Ecol.
Journal of Applied Ecology = J. Appl. Ecol.
Molecular Ecology = Mol. Ecol.
Trends in Ecology & Evolution = Trends Ecol. Evol.
Trends in Biochemical Sciences = Trends Biochem. Sci.
Trends in Genetics = Trends Genet.
Trends in Neurosciences = Trends Neurosci.
Trends in Cell Biology = Trends Cell Biol.
Biological Conservation = Biol. Conserv.
Conservation Biology = Conserv. Biol.
The American Naturalist = Am. Nat.
Evolution
Oikos
Oecologia
Behavioral Ecology = Behav. Ecol.
Animal Behaviour = Anim. Behav.
Proceedings of the Royal Society B: Biological Sciences = Proc. R. Soc. B Biol. Sci.
Philosophical Transactions of the Royal Society B = Philos. Trans. R. Soc. B
Journal of Evolutionary Biology = J. Evol. Biol.
Systematic Biology = Syst. Biol.
Molecular Biology and Evolution = Mol. Biol. Evol.
Genetics
Heredity
Microbiology
Applied and Environmental Microbiology = Appl. Environ. Microbiol.
Antimicrobial Agents and Chemotherapy = Antimicrob. Agents Chemother.
Journal of Antimicrobial Chemotherapy = J. Antimicrob. Chemother.
Clinical Infectious Diseases = Clin. Infect. Dis.
The Journal of Infectious Diseases = J. Infect. Dis.
Emerging Infectious Diseases = Emerg. Infect. Dis.
Plant Physiology = Plant Physiol.
The Plant Cell = Plant Cell
The Plant Journal = Plant J.
New Phytologist = New Phytol.
Journal of Experimental Botany = J. Exp. Bot.
Annals of Botany = Ann. Bot.
Brain
Brain Research = Brain Res.
NeuroImage = NeuroImage
Cerebral Cortex = Cereb. Cortex
Journal of Cognitive Neuroscience = J. Cogn. Neurosci.
Annals of Neurology = Ann. Neurol.
Neurology
Neuropsychologia
Biological Psychiatry = Biol. Psychiatry
American Journal of Psychiatry = Am. J. Psychiatry
Psychological Science = Psychol. Sci.
Psychological Review = Psychol. Rev.
Psychological Bulletin = Psychol. Bull.
Journal of Personality and Social Psychology = J. Pers. Soc. Psychol.
Developmental Psychology = Dev. Psychol.
Cognition
Cognitive Science = Cogn. Sci.
Behavioral and Brain Sciences = Behav. Brain Sci.
Circulation
Circulation Research = Circ. Res.
European Heart Journal = Eur. Heart J.
Journal of the American College of Cardiology = J. Am. Coll. Cardiol.
Blood
Cancer Research = Cancer Res.
Clinical Cancer Research = Clin. Cancer Res.
Journal of Clinical Oncology = J. Clin. Oncol.
Annals of Oncology = Ann. Oncol.
Journal of the National Cancer Institute = J. Natl. Cancer Inst.
International Journal of Cancer = Int. J. Cancer
British Journal of Cancer = Br. J. Cancer
Annals of Internal Medicine = Ann. Intern. Med.
JAMA Internal Medicine = JAMA Intern. Med.
JAMA Pediatrics = JAMA Pediatr.
Archives of Internal Medicine = Arch. Intern. Med.
British Journal of Surgery = Br. J. Surg.
Annals of Surgery = Ann. Surg.
Journal of the American Geriatrics Society = J. Am. Geriatr. Soc.
Pediatrics
Diabetes
Diabetes Care = Diabetes Care
Gut
Gastroenterology
Hepatology
Journal of Hepatology = J. Hepatol.
Kidney International = Kidney Int.
Thorax
American Journal of Respiratory and Critical Care Medicine = Am. J. Respir. Crit. Care Med.
European Respiratory Journal = Eur. Respir. J.
American Journal of Epidemiology = Am. J. Epidemiol.
International Journal of Epidemiology = Int. J. Epidemiol.
Epidemiology
American Journal of Public Health = Am. J. Public Health
Environmental Health Perspectives = Environ. Health Perspect.
Social Science & Medicine = Soc. Sci. Med.
Journal of Clinical Epidemiology = J. Clin. Epidemiol.
Cochrane Database of Systematic Reviews = Cochrane Database Syst. Rev.
BMC Medicine = BMC Med.
BMC Public Health = BMC Public Health
PeerJ
F1000Research = F1000Res.
Frontiers in Immunology = Front. Immunol.
Frontiers in Neuroscience = Front. Neurosci.
Frontiers in Psychology = Front. Psychol.
Frontiers in Microbiology = Front. Microbiol.
Frontiers in Genetics = Front. Genet.
International Journal of Molecular Sciences = Int. J. Mol. Sci.
Molecules
Sensors
Materials
Nanomaterials
Energies
Sustainability
Applied Sciences = Appl. Sci.
Journal of Pharmacology and Experimental Therapeutics = J. Pharmacol. Exp. Ther.
British Journal of Pharmacology = Br. J. Pharmacol.
Pharmacological Reviews = Pharmacol. Rev.
Toxicological Sciences = Toxicol. Sci.
American Economic Review = Am. Econ. Rev.
The Quarterly Journal of Economics = Q. J. Econ.
Journal of Political Economy = J. Polit. Econ.
Econometrica
The Review of Economic Studies = Rev. Econ. Stud.
Journal of Finance = J. Finance
Journal of Financial Economics = J. Financ. Econ.
American Sociological Review = Am. Sociol. Rev.
American Journal of Sociology = Am. J. Sociol.
American Political Science Review = Am. Polit. Sci. Rev.
Journal of Chemical Education = J. Chem. Educ.
American Journal of Physics = Am. J. Phys.
Physics Today = Phys. Today
Physics of Fluids = Phys. Fluids
Journal of Fluid Mechanics = J. Fluid Mech.
Physical Review Fluids = Phys. Rev. Fluids
International Journal of Heat and Mass Transfer = Int. J. Heat Mass Transf.
Journal of Materials Science = J. Mater. Sci.
Acta Materialia = Acta Mater.
Acta Crystallographica Section A = Acta Crystallogr. A
Acta Crystallographica Section D = Acta Crystallogr. D
Journal of Applied Crystallography = J. Appl. Crystallogr.
Journal of Synchrotron Radiation = J. Synchrotron Radiat.
Journal of Engineering Education = J. Eng. Educ.
Journal of Geodesy = J. Geod.
Medical Physics = Med. Phys.
Physics in Medicine & Biology = Phys. Med. Biol.
Journal of Magnetic Resonance = J. Magn. Reson.
Magnetic Resonance in Medicine = Magn. Reson. Med.
Radiology
European Radiology = Eur. Radiol.
Journal of Nuclear Medicine = J. Nucl. Med.
Journal of Biomechanics = J. Biomech.
Biomaterials
Tissue Engineering = Tissue Eng.
Biotechnology and Bioengineering = Biotechnol. Bioeng.
Metabolic Engineering = Metab. Eng.
Journal of Biotechnology = J. Biotechnol.
Applied Microbiology and Biotechnology = Appl. Microbiol. Biotechnol.
Food Chemistry = Food Chem.
Journal of Agricultural and Food Chemistry = J. Agric. Food Chem.
Journal of Dairy Science = J. Dairy Sci.
Soil Biology and Biochemistry = Soil Biol. Biochem.
Agricultural and Forest Meteorology = Agric. For. Meteorol.
Forest Ecology and Management = For. Ecol. Manag.
Marine Ecology Progress Series = Mar. Ecol. Prog. Ser.
Limnology and Oceanography = Limnol. Oceanogr.
Deep Sea Research Part I = Deep Sea Res. Part I
Journal of Physical Oceanography = J. Phys. Oceanogr.
Bulletin of the American Meteorological Society = Bull. Am. Meteorol. Soc.
Monthly Weather Review = Mon. Weather Rev.
Annual Review of Biochemistry = Annu. Rev. Biochem.
Annual Review of Physical Chemistry = Annu. Rev. Phys. Chem.
Annual Review of Astronomy and Astrophysics = Annu. Rev. Astron. Astrophys.
Annual Review of Neuroscience = Annu. Rev. Neurosci.
Annual Review of Immunology = Annu. Rev. Immunol.
Annual Review of Ecology, Evolution, and Systematics = Annu. Rev. Ecol. Evol. Syst.
Annual Review of Materials Research = Annu. Rev. Mater. Res.
Annual Review of Earth and Planetary Sciences = Annu. Rev. Earth Planet. Sci.
`;
