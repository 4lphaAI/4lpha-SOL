The hire flow's progress header — always three steps with these labels.

```jsx
<StepIndicator steps={["Fund", "Permissions", "Confirm"]} current={1} />
<StepIndicator steps={["Fund", "Permissions", "Confirm"]} current={1} compact />  {/* bottom sheet */}
```

Completed steps show a gold tick on a tint; the current step is a solid gold dot. Never let the user reach step 3 without having seen the permission sentences in step 2.
