import { createClient } from "npm:@supabase/supabase-js@2";
import type { SupabaseClient, User } from "npm:@supabase/supabase-js@2";

const allowedRoles = [
  "admin",
  "manager",
  "officer",
  "inspector",
  "storekeeper",
  "finance",
  "transport",
  "farmer",
  "buyer"
];
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function respond(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function isDisabled(user: User) {
  return Boolean(user.banned_until && Date.parse(user.banned_until) > Date.now());
}

function accountSummary(user: User) {
  const requestedRole = user.user_metadata?.requested_role;
  const role = user.app_metadata?.role ||
    (requestedRole === "farmer" || requestedRole === "buyer" ? requestedRole : "");
  const publicRequestedRoles = ["farmer", "buyer", "officer"];
  const farmerLocation = role === "farmer"
    ? {
      phone: user.user_metadata?.phone,
      district: user.user_metadata?.district,
      sector: user.user_metadata?.sector,
      cell: user.user_metadata?.cell,
      village: user.user_metadata?.village
    }
    : {};

  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.full_name || user.user_metadata?.name || "",
    role,
    requestedRole: publicRequestedRoles.includes(requestedRole) ? requestedRole : null,
    ...farmerLocation,
    disabled: isDisabled(user),
    emailVerified: Boolean(user.email_confirmed_at),
    createdAt: user.created_at,
    lastSignInAt: user.last_sign_in_at
  };
}

async function listAllUsers(adminClient: SupabaseClient) {
  const users: User[] = [];
  for (let page = 1; ; page += 1) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < 100) break;
  }
  return users;
}

Deno.serve(async request => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return respond({ error: "Method not allowed." }, 405);
  }

  const authorization = request.headers.get("Authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return respond({ error: "Sign in to continue." }, 401);

  const projectUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!projectUrl || !serviceRoleKey) {
    return respond({ error: "Admin service is not configured." }, 500);
  }

  const adminClient = createClient(projectUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    const { data: { user: actor }, error: authError } = await adminClient.auth.getUser(token);
    if (authError || !actor) return respond({ error: "Your sign-in could not be verified. Sign in again." }, 401);
    if (actor.app_metadata?.account_status === "disabled" || isDisabled(actor)) {
      return respond({ error: "This administrator account has been disabled." }, 403);
    }
    if (actor.app_metadata?.role !== "admin") {
      return respond({ error: "Only system administrators can manage accounts." }, 403);
    }

    let payload: Record<string, unknown>;
    try {
      const parsed = await request.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return respond({ error: "Invalid request body." }, 400);
      }
      payload = parsed as Record<string, unknown>;
    } catch {
      return respond({ error: "Invalid request body." }, 400);
    }

    if (payload.action === "list") {
      const users = await listAllUsers(adminClient);
      const { data: auditLogs, error: auditError } = await adminClient
        .from("admin_audit_logs")
        .select("id, actor_email, target_email, action, details, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (auditError) throw auditError;
      return respond({
        users: users.map(accountSummary),
        auditLogs
      });
    }

    if (payload.action !== "update" && payload.action !== "delete") {
      return respond({ error: "Unsupported admin action." }, 400);
    }

    const userId = payload.userId;
    if (typeof userId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
      return respond({ error: "Select a valid account." }, 400);
    }

    const { data: targetResult, error: targetError } = await adminClient.auth.admin.getUserById(userId);
    if (targetError) throw targetError;
    const target = targetResult.user;
    if (!target) return respond({ error: "Account not found." }, 404);

    if (payload.action === "delete") {
      if (target.id === actor.id) {
        return respond({ error: "You cannot delete your own administrator account." }, 400);
      }
      if (accountSummary(target).role !== "farmer") {
        return respond({ error: "Only registered farmer accounts can be deleted here." }, 400);
      }

      const { error: deleteError } = await adminClient.auth.admin.deleteUser(target.id);
      if (deleteError) throw deleteError;

      const { error: auditError } = await adminClient.from("admin_audit_logs").insert({
        actor_user_id: actor.id,
        actor_email: actor.email,
        target_email: target.email,
        action: "account_deleted",
        details: { role: "farmer" }
      });
      if (auditError) {
        return respond({ error: "Farmer account was deleted, but its audit record could not be saved." }, 500);
      }
      return respond({ deleted: true, userId: target.id });
    }

    const fullName = payload.fullName;
    const role = payload.role;
    const disabled = payload.disabled;
    if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 120) {
      return respond({ error: "Enter a name between 1 and 120 characters." }, 400);
    }
    if (typeof role !== "string" || !allowedRoles.includes(role)) {
      return respond({ error: "Select a valid role." }, 400);
    }
    if (typeof disabled !== "boolean") {
      return respond({ error: "Select whether the account is active or disabled." }, 400);
    }
    if (target.id === actor.id && (role !== "admin" || disabled)) {
      return respond({ error: "You cannot disable or remove administrator access from your own account." }, 400);
    }

    let farmerProfile: Record<string, string> | null = null;
    if (payload.farmerProfile !== null && payload.farmerProfile !== undefined) {
      if (!payload.farmerProfile || typeof payload.farmerProfile !== "object" || Array.isArray(payload.farmerProfile)) {
        return respond({ error: "Enter a valid farmer profile." }, 400);
      }
      const submittedProfile = payload.farmerProfile as Record<string, unknown>;
      const fields = ["phone", "district", "sector", "cell", "village"];
      const limits: Record<string, number> = { phone: 32, district: 120, sector: 120, cell: 120, village: 120 };
      farmerProfile = {};
      for (const field of fields) {
        const value = submittedProfile[field];
        if (typeof value !== "string" || !value.trim() || value.trim().length > limits[field]) {
          return respond({ error: "Complete the farmer phone number and district, sector, cell, and village using the allowed lengths." }, 400);
        }
        farmerProfile[field] = value.trim();
      }
      if (role !== "farmer") {
        return respond({ error: "Farmer details can only be updated for a farmer account." }, 400);
      }
    }
    if (role === "farmer" && !farmerProfile && accountSummary(target).role !== "farmer") {
      return respond({ error: "Complete the farmer profile before assigning the farmer role." }, 400);
    }

    const targetIsAdmin = target.app_metadata?.role === "admin";
    if (targetIsAdmin && !isDisabled(target) && (role !== "admin" || disabled)) {
      const allUsers = await listAllUsers(adminClient);
      const activeAdmins = allUsers.filter(user =>
        user.app_metadata?.role === "admin" && !isDisabled(user)
      );
      if (activeAdmins.length <= 1) {
        return respond({ error: "The last active administrator cannot be disabled or demoted." }, 400);
      }
    }

    const nextAppMetadata = { ...target.app_metadata, role };
    if (role !== target.app_metadata?.role) {
      delete nextAppMetadata.farmer_id;
      delete nextAppMetadata.buyer_id;
    }
    nextAppMetadata.account_status = disabled ? "disabled" : "active";

    const nextUserMetadata = { ...target.user_metadata, full_name: fullName.trim() };
    if (farmerProfile) Object.assign(nextUserMetadata, farmerProfile);
    const { data: updatedResult, error: updateError } = await adminClient.auth.admin.updateUserById(userId, {
      user_metadata: nextUserMetadata,
      app_metadata: nextAppMetadata,
      ban_duration: disabled ? "876000h" : "none"
    });
    if (updateError) throw updateError;

    const action = disabled
      ? "account_disabled"
      : isDisabled(target) ? "account_restored" : "account_updated";
    const { error: auditError } = await adminClient.from("admin_audit_logs").insert({
      actor_user_id: actor.id,
      actor_email: actor.email,
      target_user_id: target.id,
      target_email: target.email,
      action,
      details: { role, disabled, updatedFarmerProfile: Boolean(farmerProfile) }
    });
    if (auditError) {
      return respond({ error: "Account was updated, but its audit record could not be saved. Check the account before retrying." }, 500);
    }

    return respond({ user: accountSummary(updatedResult.user) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected admin service error.";
    return respond({ error: message }, 500);
  }
});
