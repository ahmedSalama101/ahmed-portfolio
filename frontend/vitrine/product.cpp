#include "engine/vitrine.hpp"
#include <string>
using namespace vitrine;

// A hand-built, image-free character mesh. Every visible feature is generated
// as native parametric geometry and shaded by the Vitrine WebGL renderer.
static void ellipsoid(Scene& s, const char* id, V center, V radius,
                      unsigned color, double rough=0.78, double metal=0.0,
                      int nu=28, int nv=20) {
    auto surface=[=](double u,double v)->V {
        const double a=tau*u;
        const double b=3.141592653589793*(0.012+0.976*v);
        return {center.x+radius.x*cos(a)*sin(b),
                center.y+radius.y*cos(b),
                center.z+radius.z*sin(a)*sin(b)};
    };
    s.patch(id,nu,nv,color,rough,metal,{0,0,0},{0,0,0},{0,1,0},0,surface);
}

static void tube(Scene& s,const char* id,V a,V b,double r,unsigned color) {
    V mid=(a+b)*0.5;
    V d=b-a;
    // The long axis is approximated by an ellipsoid; this keeps the mesh robust.
    ellipsoid(s,id,mid,{r,r,sqrt(d.x*d.x+d.y*d.y+d.z*d.z)*0.5+r},
              color,.72,0,18,14);
}

void product(Scene& s) {
    // Palette sampled from the reference photo: dark hair/jacket, warm skin,
    // and the distinctive turquoise, ivory and muted rust scarf.
    const unsigned skin=0xD99B83, skinLight=0xE8B19A, shadow=0x9D625A;
    const unsigned hair=0x10131A, hairLight=0x202630;
    const unsigned jacket=0x101722, jacketEdge=0x293443;
    const unsigned scarfTeal=0x438F88, scarfLight=0xD8D3C5, scarfRust=0xA96D58;
    const unsigned eye=0x211B1B, iris=0x382B28, white=0xE9DED4;

    // Shoulders, upper body and open dark jacket.
    ellipsoid(s,"torso", {0,-1.02,-.02},{1.18,.88,.43},jacket,.9,0,40,26);
    ellipsoid(s,"left_lapel",{-.53,-.62,.31},{.28,.67,.16},jacketEdge,.82,0);
    ellipsoid(s,"right_lapel",{.53,-.62,.31},{.28,.67,.16},jacketEdge,.82,0);
    ellipsoid(s,"neck",{0,-.05,.02},{.235,.43,.25},skin,.84,0);

    // The scarf sits in front of the neck and falls naturally over the chest.
    ellipsoid(s,"scarf_back",{0,-.40,.23},{.48,.52,.19},scarfLight,.94,0);
    ellipsoid(s,"scarf_left",{-.22,-.91,.39},{.22,.77,.13},scarfTeal,.95,0);
    ellipsoid(s,"scarf_right",{.22,-.88,.405},{.22,.72,.14},scarfLight,.95,0);
    ellipsoid(s,"scarf_fold_a",{-.21,-.94,.51},{.12,.61,.035},scarfLight,.9,0);
    ellipsoid(s,"scarf_fold_b",{.23,-.91,.53},{.11,.57,.035},scarfTeal,.9,0);
    ellipsoid(s,"scarf_rust_detail",{.02,-1.17,.55},{.19,.045,.025},scarfRust,.9,0);
    ellipsoid(s,"scarf_pattern_1",{-.18,-.57,.53},{.12,.025,.018},scarfRust,.9,0);
    ellipsoid(s,"scarf_pattern_2",{.19,-1.28,.54},{.12,.025,.018},scarfRust,.9,0);

    // Head silhouette, ears and face planes.
    ellipsoid(s,"head",{0,.72,.04},{.57,.79,.43},skin,.78,0,48,36);
    ellipsoid(s,"left_ear",{-.565,.62,.015},{.145,.235,.15},skin,.82,0);
    ellipsoid(s,"right_ear",{.565,.62,.015},{.145,.235,.15},skin,.82,0);
    ellipsoid(s,"left_ear_inner",{-.60,.62,.135},{.065,.13,.035},shadow,.9,0);
    ellipsoid(s,"right_ear_inner",{.60,.62,.135},{.065,.13,.035},shadow,.9,0);

    // Hair cap and short curls along the front/top silhouette.
    ellipsoid(s,"hair_cap",{0,1.22,-.005},{.595,.43,.445},hair,.56,0,48,24);
    ellipsoid(s,"hair_back",{0,.91,-.255},{.55,.53,.22},hair,.72,0,36,20);
    const V curls[]={
      {-.48,1.32,.13},{-.38,1.53,.12},{-.20,1.61,.10},{0,1.64,.10},
      {.20,1.60,.10},{.39,1.50,.12},{.49,1.31,.13},
      {-.52,1.15,.12},{.52,1.16,.12},{-.29,1.43,.27},{.02,1.51,.30},{.30,1.42,.27}
    };
    for(int i=0;i<12;i++)
      ellipsoid(s,("curl_"+std::to_string(i)).c_str(),curls[i],
                {.115,.105,.105},i%3?hair:hairLight,.62,0,16,12);

    // Forehead curls / hairline, layered over the upper face silhouette.
    ellipsoid(s,"fringe_left",{-.29,1.34,.405},{.20,.12,.095},hair,.58,0,22,14);
    ellipsoid(s,"fringe_center",{-.04,1.39,.435},{.20,.105,.085},hairLight,.58,0,22,14);
    ellipsoid(s,"fringe_right",{.25,1.34,.405},{.19,.12,.09},hair,.58,0,22,14);

    // Brows, eyes, irises and catchlights. The slight asymmetry avoids a toy-like face.
    ellipsoid(s,"brow_left",{-.245,1.015,.405},{.18,.047,.055},hair,.72,0);
    ellipsoid(s,"brow_right",{.245,1.025,.405},{.18,.047,.055},hair,.72,0);
    ellipsoid(s,"eye_left",{-.235,.875,.438},{.125,.072,.052},white,.35,0);
    ellipsoid(s,"eye_right",{.235,.885,.438},{.125,.072,.052},white,.35,0);
    ellipsoid(s,"iris_left",{-.225,.873,.485},{.052,.055,.022},iris,.28,0);
    ellipsoid(s,"iris_right",{.245,.883,.485},{.052,.055,.022},iris,.28,0);
    ellipsoid(s,"pupil_left",{-.222,.873,.502},{.024,.033,.012},eye,.2,0);
    ellipsoid(s,"pupil_right",{.248,.883,.502},{.024,.033,.012},eye,.2,0);
    ellipsoid(s,"glint_left",{-.235,.895,.514},{.014,.014,.008},white,.12,0);
    ellipsoid(s,"glint_right",{.235,.905,.514},{.014,.014,.008},white,.12,0);

    // Nose bridge, tip and nostril shadows.
    ellipsoid(s,"nose_bridge",{0,.69,.445},{.082,.22,.105},skinLight,.76,0);
    ellipsoid(s,"nose_tip",{0,.565,.515},{.13,.085,.085},skinLight,.72,0);
    ellipsoid(s,"nostril_left",{-.075,.535,.565},{.035,.018,.012},shadow,.95,0);
    ellipsoid(s,"nostril_right",{.075,.535,.565},{.035,.018,.012},shadow,.95,0);

    // A relaxed smile with a defined upper lip and lower-lip highlight.
    ellipsoid(s,"upper_lip",{0,.315,.468},{.205,.043,.045},shadow,.8,0);
    ellipsoid(s,"smile_opening",{0,.305,.502},{.155,.024,.014},0x482B2B,.95,0);
    ellipsoid(s,"lower_lip",{0,.265,.478},{.145,.035,.035},skinLight,.72,0);
    ellipsoid(s,"chin_highlight",{0,.13,.39},{.20,.085,.035},skinLight,.9,0);

    // Soft cheek planes add depth without turning the portrait into a mask.
    ellipsoid(s,"cheek_left",{-.34,.53,.34},{.16,.13,.075},skinLight,.9,0);
    ellipsoid(s,"cheek_right",{.34,.54,.34},{.16,.13,.075},skinLight,.9,0);
}
