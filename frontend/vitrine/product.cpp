#include "engine/vitrine.hpp"
using namespace vitrine;

void product(Scene& s) {
    const V origin{0,0,0}, noTravel{0,0,0}, yAxis{0,1,0};
    auto sphere = [](double radius, V center) {
        return [=](double u,double v)->V {
            double a=tau*u;
            // Keep the poles slightly open so finite-difference normals stay defined.
            double b=3.141592653589793*(0.015+0.97*v);
            return {center.x+radius*cos(a)*sin(b),
                    center.y+radius*cos(b),
                    center.z+radius*sin(a)*sin(b)};
        };
    };
    s.patch("core",72,48,0x9B8CFF,.22,.18,origin,noTravel,yAxis,0,
            sphere(0.83,{0,0,0}));

    auto torus = [](double major,double minor,double z) {
        return [=](double u,double v)->V {
            double a=tau*u,b=tau*v,r=major+minor*cos(b);
            return {r*cos(a),r*sin(a),z+minor*sin(b)};
        };
    };
    s.patch("orbit_outer",112,16,0x64E5D1,.28,.68,origin,noTravel,yAxis,0,
            torus(1.12,.025,0));
    s.patch("orbit_inner",96,14,0xF0B8FF,.2,.58,origin,noTravel,yAxis,0,
            torus(.98,.012,.12));
    s.patch("halo",96,14,0xD6D0FF,.32,.24,origin,noTravel,yAxis,0,
            torus(1.28,.009,-.16));
}
