import { type RouteConfig, index, route } from "@react-router/dev/routes";


export default [
  // Layout principale per il recupero della sessione (/users/me)
  route("/", "routes/layout/recoveryAuthLayout.tsx", [
    index("routes/home.tsx"),
    route("/clubs", "routes/clubs.tsx"),
    route("/clubs/:id", "routes/club.tsx"),
    route("/tournaments/:id", "routes/tournament.tsx"),
    
    

    


    // Rotte riservate SOLTANTO ai visitatori (se loggato ti reindirizza altrove)
    route("/", "routes/layout/guestOnlyLayout.tsx", [
      route("/auth", "routes/auth.tsx"),
      route("/auth/emailconfirmation", "routes/confirmationEmail.tsx"),
      route("/auth/resetpassword", "routes/resetPassword.tsx"),
    
    ]),

    // Rotte PROTETTE: richiedono autenticazione (auth === true)
    route("/", "routes/layout/protectedLayout.tsx", [
      route("/user", "routes/user.tsx"),
      route("/user/player", "routes/player.tsx"),
      route("/booking/:id", "routes/booking.tsx"),
      route("/clubs/:id/manage", "routes/clubManage.tsx"),
      route("/clubs/:id/managerbookings", "routes/managerbookings.tsx"),
      route("/tournaments/:id/adminalessio", "routes/adminTournamentManagement.tsx"),
    ]),

  ]),
] satisfies RouteConfig;

